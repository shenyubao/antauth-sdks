import Foundation
import Security
import CryptoKit
import CoreFoundation

public enum IDTokenValidationError: Error { case invalidIdentity }

/// Verifies the signed identity independently of AppAuth's parsed token claims.
public enum IDTokenValidator {
    public static func validate(idToken: String, accessToken: String, issuer: String, clientId: String, nonce: String?, expectedSubject: String? = nil, session: URLSession) async throws -> [String: Any] {
        guard let source = URLComponents(string: issuer), source.scheme == "https", source.host != nil,
              source.user == nil, source.password == nil, source.query == nil, source.fragment == nil,
              source.path == "/oidc/" + clientId, let endpoint = URL(string: issuer + "/jwks") else { throw IDTokenValidationError.invalidIdentity }
        var request = URLRequest(url: endpoint, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 10)
        request.setValue("no-store", forHTTPHeaderField: "Cache-Control")
        let (data, response) = try await session.data(for: request)
        guard let response = response as? HTTPURLResponse, response.statusCode == 200, response.url == endpoint,
              data.count <= 1_048_576, let jwks = try JSONSerialization.jsonObject(with: data) as? [String: Any] else { throw IDTokenValidationError.invalidIdentity }
        return try validate(idToken: idToken, accessToken: accessToken, issuer: issuer, clientId: clientId, nonce: nonce, expectedSubject: expectedSubject, jwks: jwks)
    }

    /// Pure validation overload used by signed fixtures and callers with a fixed JWKS transport.
    public static func validate(idToken: String, accessToken: String, issuer: String, clientId: String, nonce: String?, expectedSubject: String? = nil, jwks: [String: Any], now: Date = Date()) throws -> [String: Any] {
        guard idToken.utf8.count <= 16_384, !accessToken.isEmpty, !issuer.isEmpty, !clientId.isEmpty else { throw IDTokenValidationError.invalidIdentity }
        let parts = idToken.split(separator: ".", omittingEmptySubsequences: false).map(String.init)
        guard parts.count == 3,
              let header = try JSONSerialization.jsonObject(with: decode(parts[0])) as? [String: Any],
              let claims = try JSONSerialization.jsonObject(with: decode(parts[1])) as? [String: Any],
              header["alg"] as? String == "RS256", let kid = header["kid"] as? String, !kid.isEmpty,
              header["crit"] == nil, header["b64"] == nil, header["jwk"] == nil, header["jku"] == nil, header["x5u"] == nil,
              header["typ"] == nil || header["typ"] as? String == "JWT",
              let keys = jwks["keys"] as? [[String: Any]], keys.count <= 32 else { throw IDTokenValidationError.invalidIdentity }
        let candidates = keys.filter { $0["kid"] as? String == kid }
        guard candidates.count == 1, let key = candidates.first, key["kty"] as? String == "RSA",
              key["alg"] == nil || key["alg"] as? String == "RS256",
              key["use"] == nil || key["use"] as? String == "sig",
              let modulus = key["n"] as? String, let exponent = key["e"] as? String else { throw IDTokenValidationError.invalidIdentity }
        if let operations = key["key_ops"] { guard let operations = operations as? [String], operations.contains("verify") else { throw IDTokenValidationError.invalidIdentity } }
        let publicKey = try rsaPublicKey(modulus: decode(modulus), exponent: decode(exponent))
        let message = Data((parts[0] + "." + parts[1]).utf8)
        guard SecKeyVerifySignature(publicKey, .rsaSignatureMessagePKCS1v15SHA256, message as CFData, try decode(parts[2]) as CFData, nil) else { throw IDTokenValidationError.invalidIdentity }
        guard claims["iss"] as? String == issuer else { throw IDTokenValidationError.invalidIdentity }
        let audiences: [String]
        if let audience = claims["aud"] as? String { audiences = [audience] }
        else if let audience = claims["aud"] as? [String] { audiences = audience }
        else { throw IDTokenValidationError.invalidIdentity }
        guard audiences.contains(clientId), !audiences.isEmpty,
              audiences.count <= 1 || claims["azp"] as? String == clientId,
              claims["azp"] == nil || claims["azp"] as? String == clientId else { throw IDTokenValidationError.invalidIdentity }
        let expiration = try numeric(claims, "exp"), issued = try numeric(claims, "iat"), time = now.timeIntervalSince1970
        guard expiration > time - 30, issued <= time + 30, issued <= expiration else { throw IDTokenValidationError.invalidIdentity }
        if claims["nbf"] != nil { guard try numeric(claims, "nbf") <= time + 30 else { throw IDTokenValidationError.invalidIdentity } }
        guard let subject = claims["sub"] as? String, !subject.isEmpty, subject.utf8.count <= 1024,
              expectedSubject == nil || subject == expectedSubject else { throw IDTokenValidationError.invalidIdentity }
        if let nonce { guard !nonce.isEmpty, let actual = claims["nonce"] as? String, equal(nonce, actual) else { throw IDTokenValidationError.invalidIdentity } }
        let accessHash = Data(SHA256.hash(data: Data(accessToken.utf8))).prefix(16)
        let expectedHash = encode(Data(accessHash))
        guard let actualHash = claims["at_hash"] as? String, equal(expectedHash, actualHash) else { throw IDTokenValidationError.invalidIdentity }
        return claims
    }

    public static func validateUserInfo(subject: String, userInfo: [String: Any]) throws {
        guard !subject.isEmpty, userInfo["sub"] as? String == subject else { throw IDTokenValidationError.invalidIdentity }
    }

    private static func numeric(_ claims: [String: Any], _ key: String) throws -> Double {
        guard let number = claims[key] as? NSNumber, CFGetTypeID(number) != CFBooleanGetTypeID(), number.doubleValue.isFinite, number.doubleValue >= 0 else { throw IDTokenValidationError.invalidIdentity }
        return number.doubleValue
    }

    private static func decode(_ value: String) throws -> Data {
        guard !value.isEmpty, value.range(of: "^[A-Za-z0-9_-]+$", options: .regularExpression) != nil, value.count % 4 != 1 else { throw IDTokenValidationError.invalidIdentity }
        let raw = value.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        guard let data = Data(base64Encoded: raw + String(repeating: "=", count: (4 - raw.count % 4) % 4)), encode(data) == value else { throw IDTokenValidationError.invalidIdentity }
        return data
    }

    private static func encode(_ value: Data) -> String {
        value.base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }

    private static func equal(_ left: String, _ right: String) -> Bool {
        let a = Array(left.utf8), b = Array(right.utf8)
        guard a.count == b.count else { return false }
        return zip(a, b).reduce(UInt8(0)) { $0 | ($1.0 ^ $1.1) } == 0
    }

    private static func rsaPublicKey(modulus: Data, exponent: Data) throws -> SecKey {
        let bytes = Array(modulus.drop(while: { $0 == 0 }))
        guard let first = bytes.first else { throw IDTokenValidationError.invalidIdentity }
        let bits = bytes.count * 8 - first.leadingZeroBitCount
        let exponentBytes = Array(exponent.drop(while: { $0 == 0 }))
        guard (2048...8192).contains(bits), !exponentBytes.isEmpty, exponentBytes.count <= 4 else { throw IDTokenValidationError.invalidIdentity }
        let value = exponentBytes.reduce(UInt64(0)) { ($0 << 8) | UInt64($1) }
        guard value >= 3, value % 2 == 1 else { throw IDTokenValidationError.invalidIdentity }
        func length(_ count: Int) -> Data {
            if count < 128 { return Data([UInt8(count)]) }
            var value = count, encoded: [UInt8] = []
            while value > 0 { encoded.insert(UInt8(value & 255), at: 0); value >>= 8 }
            return Data([0x80 | UInt8(encoded.count)] + encoded)
        }
        func integer(_ raw: [UInt8]) -> Data {
            var content = raw
            if content.first! & 0x80 != 0 { content.insert(0, at: 0) }
            return Data([0x02]) + length(content.count) + Data(content)
        }
        let content = integer(bytes) + integer(exponentBytes)
        let encoded = Data([0x30]) + length(content.count) + content
        let attributes: [CFString: Any] = [kSecAttrKeyType: kSecAttrKeyTypeRSA, kSecAttrKeyClass: kSecAttrKeyClassPublic, kSecAttrKeySizeInBits: bits]
        guard let key = SecKeyCreateWithData(encoded as CFData, attributes as CFDictionary, nil) else { throw IDTokenValidationError.invalidIdentity }
        return key
    }
}

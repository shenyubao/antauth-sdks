import AuthenticationServices
import Foundation

@MainActor final class NativePasskey: NSObject, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
    let window: UIWindow
    var continuation: CheckedContinuation<[String: Any], Error>?
    var controller: ASAuthorizationController?
    init(window: UIWindow) { self.window = window }
    func perform(options: [String: Any], register: Bool) async throws -> [String: Any] {
        guard let challenge = (options["challenge"] as? String).flatMap(Data.base64URL) else { throw AntAuthFailure(code: "invalid_challenge", message: "Passkey请求无效。") }
        let request: ASAuthorizationRequest
        if register {
            guard let rp = options["rp"] as? [String: Any], let rpID = rp["id"] as? String, let user = options["user"] as? [String: Any], let userID = (user["id"] as? String).flatMap(Data.base64URL), let name = user["name"] as? String else { throw AntAuthFailure(code: "invalid_challenge", message: "Passkey请求无效。") }
            request = ASAuthorizationPlatformPublicKeyCredentialProvider(relyingPartyIdentifier: rpID).createCredentialRegistrationRequest(challenge: challenge, name: name, userID: userID)
        } else {
            guard let rpID = options["rpId"] as? String else { throw AntAuthFailure(code: "invalid_challenge", message: "Passkey请求无效。") }
            let assertion = ASAuthorizationPlatformPublicKeyCredentialProvider(relyingPartyIdentifier: rpID).createCredentialAssertionRequest(challenge: challenge)
            assertion.allowedCredentials = (options["allowCredentials"] as? [[String: Any]] ?? []).compactMap { item in
                guard let id = (item["id"] as? String).flatMap(Data.base64URL) else { return nil }
                return ASAuthorizationPlatformPublicKeyCredentialDescriptor(credentialID: id)
            }
            assertion.userVerificationPreference = options["userVerification"] as? String == "required" ? .required : .preferred
            request = assertion
        }
        return try await withCheckedThrowingContinuation { continuation in
            self.continuation = continuation; let controller = ASAuthorizationController(authorizationRequests: [request]); self.controller = controller
            controller.delegate = self; controller.presentationContextProvider = self; controller.performRequests()
        }
    }
    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor { window }
    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        var value: [String: Any]
        if let credential = authorization.credential as? ASAuthorizationPlatformPublicKeyCredentialAssertion {
            value = ["id": credential.credentialID.base64URL, "rawId": credential.credentialID.base64URL, "type": "public-key", "response": ["clientDataJSON": credential.rawClientDataJSON.base64URL, "authenticatorData": credential.rawAuthenticatorData.base64URL, "signature": credential.signature.base64URL, "userHandle": credential.userID.base64URL], "clientExtensionResults": [:]]
        } else if let credential = authorization.credential as? ASAuthorizationPlatformPublicKeyCredentialRegistration {
            value = ["id": credential.credentialID.base64URL, "rawId": credential.credentialID.base64URL, "type": "public-key", "response": ["clientDataJSON": credential.rawClientDataJSON.base64URL, "attestationObject": credential.rawAttestationObject?.base64URL ?? ""], "clientExtensionResults": [:]]
        } else { finish(.failure(AntAuthFailure(code: "unsupported_capability", message: "无法使用此Passkey。"))); return }
        finish(.success(value))
    }
    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) { finish(.failure(AntAuthFailure(code: "user_cancelled", message: "Passkey验证已取消。"))) }
    func finish(_ result: Result<[String: Any], Error>) { let pending = continuation; continuation = nil; controller = nil; pending?.resume(with: result) }
}
extension Data {
    static func base64URL(_ text: String) -> Data? { Data(base64Encoded: text.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/") + String(repeating: "=", count: (4 - text.count % 4) % 4)) }
    var base64URL: String { base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "") }
}
extension AntAuthClient {
    public func signInWithPasskey(window: UIWindow, register: Bool = false, input: [String: Any] = [:]) async {
        var input = input; if register && input["name"] == nil { input["name"] = "此设备" }
        await submit(action: register ? "passkey.register.options" : "passkey.login.options", input: input)
        guard failure == nil, let result = transaction?.result, let options = result["options"] as? [String: Any], let challenge = result["challenge_id"] as? String else { return }
        let agent = NativePasskey(window: window)
        do {
            let credential = try await agent.perform(options: options, register: register)
            await submit(action: register ? "passkey.register.verify" : "passkey.login.verify", input: ["challenge_id": challenge, "credential": credential])
        } catch { report(error) }
    }
}

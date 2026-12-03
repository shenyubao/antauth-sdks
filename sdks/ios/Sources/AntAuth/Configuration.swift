import Foundation
public struct AntAuthConfiguration: Codable, Sendable {
    public var issuer: String
    public var clientId: String
    public var authorizationOrigin: String?
    public var redirectUri: String
    public var nativeClientId: String?
    public var appleSourceId: String?
    public var wechatAppId: String?
    public var wechatUniversalLink: String?
    public var scope: String?
    public var apis: [String: String]?
    public init(issuer: String, clientId: String, authorizationOrigin: String? = nil, redirectUri: String, nativeClientId: String? = nil, appleSourceId: String? = nil, wechatAppId: String? = nil, wechatUniversalLink: String? = nil, apis: [String: String]? = nil, scope: String? = nil) {
        self.issuer = issuer; self.clientId = clientId; self.authorizationOrigin = authorizationOrigin
        self.redirectUri = redirectUri; self.nativeClientId = nativeClientId?.isEmpty == false ? nativeClientId : nil
        self.appleSourceId = appleSourceId; self.wechatAppId = wechatAppId; self.wechatUniversalLink = wechatUniversalLink
        self.apis = apis
        self.scope = scope.map { $0.split(whereSeparator: \.isWhitespace).joined(separator: " ") }
    }
}
public struct AntAuthFailure: Error, Identifiable, Sendable {
    public var id: String { code }
    public let code: String
    public let message: String
    public let retryable: Bool
    public init(code: String, message: String, retryable: Bool = false) { self.code = code; self.message = message; self.retryable = retryable }
}
public struct NativeTransaction: Identifiable {
    public let value: [String: Any]
    public var id: String { value["transaction_id"] as? String ?? "" }
    public var revision: Int { value["revision"] as? Int ?? 0 }
    public var step: [String: Any] { value["step"] as? [String: Any] ?? [:] }
    public var type: String { step["type"] as? String ?? "login" }
    public var actions: [String] { step["allowed_actions"] as? [String] ?? [] }
    public var data: [String: Any] { step["data"] as? [String: Any] ?? [:] }
    public var context: [String: Any] { data["context"] as? [String: Any] ?? [:] }
    public var result: [String: Any] { data["result"] as? [String: Any] ?? [:] }
    public init(value: [String: Any]) { self.value = value }
}

import Foundation
import UIKit
import SwiftUI
import AntAuth

@MainActor @objc public final class AntAuthAdapter: NSObject {
    private static weak var current: AntAuthAdapter?
    var client: AntAuthClient?
    @objc public override init() { super.init() }
    @objc public func configure(_ json: String) throws {
        let configuration = try JSONDecoder().decode(AntAuthConfiguration.self, from: Data(json.utf8))
        if let old = client { guard old.configuration.issuer == configuration.issuer, old.configuration.clientId == configuration.clientId, old.configuration.redirectUri == configuration.redirectUri else { throw NSError(domain: "AntAuth", code: 1) }; return }
        client = MainActor.assumeIsolated { AntAuthClient(configuration: configuration) }; Self.current = self
    }
    @objc public static func handleURL(_ url: URL) -> Bool {
        guard let client = current?.client, client.wechatAvailable else { return false }
        let configuration = client.configuration
        let universal = configuration.wechatUniversalLink.flatMap(URL.init(string:))
        let redirect = URL(string: configuration.redirectUri)
        guard url.scheme == configuration.wechatAppId || (url.scheme == "https" && url.host == universal?.host && url.port == universal?.port && url.path.hasPrefix(universal?.path ?? "/mobile/ios/wechat")) || (url.scheme == "https" && url.host == redirect?.host && url.port == redirect?.port && url.path == "/mobile/ios/wechat") else { return false }
        client.handleWechatURL(url); return true
    }
    @MainActor @objc public func state() -> String {
        guard let client else { return "{}" }
        var value: [String: Any] = ["status": client.status, "authenticated": client.authenticated, "busy": client.busy, "scope": client.grantedScope]
        if let user = client.userInfo { value["user"] = user }
        if let transaction = client.transaction { var publicValue = transaction.value; if var step = publicValue["step"] as? [String: Any], var data = step["data"] as? [String: Any] { data.removeValue(forKey: "result"); step["data"] = data; publicValue["step"] = step }; value["transaction"] = publicValue }
        if let error = client.failure { value["error"] = ["code": error.code, "message": error.message] }
        return (try? JSONSerialization.data(withJSONObject: value)).flatMap { String(data: $0, encoding: .utf8) } ?? "{}"
    }
    @MainActor @objc public func canRun() -> Bool { client != nil && client?.busy != true }
    @MainActor @objc public func present() {
        guard let client, let window = UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene }).flatMap(\.windows).first(where: \.isKeyWindow), var controller = window.rootViewController else { return }
        while let next = controller.presentedViewController { controller = next }
        controller.present(UIHostingController(rootView: AntAuthView(client: client)), animated: true)
    }
    @MainActor @objc public func start(_ completion: @escaping (String) -> Void) { Task { await client?.start(); completion(state()) } }
    @MainActor @objc public func submit(_ action: String, input: String, completion: @escaping (String) -> Void) {
        Task { if let data = input.data(using: .utf8), let value = try? JSONSerialization.jsonObject(with: data) as? [String: Any] { await client?.submit(action: action, input: value) }; completion(state()) }
    }
    @MainActor @objc public func refreshTransaction(_ completion: @escaping (String) -> Void) { Task { await client?.refreshTransaction(); completion(state()) } }
    @MainActor func waitUntilIdle() async { let deadline = Date().addingTimeInterval(60); while client?.busy == true && Date() < deadline { try? await Task.sleep(nanoseconds: 50_000_000) } }
    @MainActor @objc public func readProfile(_ completion: @escaping (String) -> Void) { Task { client?.profile(forceRefresh: false); await waitUntilIdle(); completion(state()) } }
    @MainActor @objc public func refreshSession(_ completion: @escaping (String) -> Void) { Task { client?.profile(forceRefresh: true); await waitUntilIdle(); completion(state()) } }
    @MainActor @objc public func revoke(_ completion: @escaping () -> Void) { Task { client?.revoke(); await waitUntilIdle(); completion() } }
    @MainActor @objc public func browserLogout() { client?.startBrowserLogout() }
    @MainActor @objc public func cancel(_ completion: @escaping () -> Void) { Task { await client?.cancelTransaction(); completion() } }
    @MainActor @objc public func signInWithBrowser(_ completion: @escaping (String) -> Void) { Task { client?.login(); await waitUntilIdle(); completion(state()) } }
    @MainActor @objc public func signInWithPasskey(_ register: Bool, completion: @escaping (String) -> Void) { Task { if let window = UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene }).flatMap(\.windows).first(where: \.isKeyWindow) { await client?.signInWithPasskey(window: window, register: register) }; completion(state()) } }
    @MainActor @objc public func request(_ apiName: String, path: String, options: String, completion: @escaping (String?, String?) -> Void) {
        Task { do {
            guard let client, let input = try JSONSerialization.jsonObject(with: Data(options.utf8)) as? [String: Any] else { completion(nil, "invalid_request"); return }
            let response = try await client.request(apiName: apiName, path: path, method: input["method"] as? String ?? "GET", headers: input["headers"] as? [String: String] ?? [:], body: input["body"])
            let data = try JSONSerialization.data(withJSONObject: ["status": response.status, "data": response.data]); completion(String(data: data, encoding: .utf8), nil)
        } catch { completion(nil, "request_failed") } }
    }
}

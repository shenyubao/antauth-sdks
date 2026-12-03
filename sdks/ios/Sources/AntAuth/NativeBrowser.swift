import Foundation
import AuthenticationServices
import CryptoKit

@MainActor final class NativeBrowser: NSObject, ASWebAuthenticationPresentationContextProviding {
    let window: UIWindow
    var session: ASWebAuthenticationSession?
    init(window: UIWindow) { self.window = window }
    func open(_ url: URL, redirect: URL) async throws -> URL {
        guard url.scheme == "https", redirect.scheme == "https", let host = redirect.host else { throw AntAuthFailure(code: "invalid_configuration", message: "浏览器接续配置无效。") }
        return try await withCheckedThrowingContinuation { continuation in
            let callback = ASWebAuthenticationSession.Callback.https(host: host, path: redirect.path)
            let session = ASWebAuthenticationSession(url: url, callback: callback) { url, _ in
                guard let url else { continuation.resume(throwing: AntAuthFailure(code: "user_cancelled", message: "外部认证已取消。")); return }
                continuation.resume(returning: url)
            }
            self.session = session; session.presentationContextProvider = self
            if !session.start() { continuation.resume(throwing: AntAuthFailure(code: "unsupported_capability", message: "无法启动系统浏览器。")) }
        }
    }
    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor { window }
}
extension AntAuthClient {
    public func startExternal(input: [String: Any], window: UIWindow) async {
        let verifier = UUID().uuidString.replacingOccurrences(of: "-", with: "") + UUID().uuidString.replacingOccurrences(of: "-", with: "")
        var input = input; input["code_challenge"] = Data(SHA256.hash(data: Data(verifier.utf8))).base64URL
        await submit(action: "browser.start", input: input)
        guard failure == nil, let result = transaction?.result, let raw = result["launch_url"] as? String, let url = URL(string: raw), let target = URL(string: redirect), let handoff = result["handoff_id"] as? String, let state = nativeRequest?.state else { return }
        let agent = NativeBrowser(window: window); nativeBrowser = agent
        do {
            let callback = try await agent.open(url, redirect: target)
            guard callback.scheme == target.scheme, callback.host == target.host, callback.path == target.path, callback.port == target.port, callback.query == target.query, let fragment = callback.fragment else { throw ClientError.invalid }
            let query = URLComponents(string: "https://callback.invalid/?" + fragment)?.queryItems ?? []
            func unique(_ key: String) -> String? { let items = query.filter { $0.name == key }; return items.count == 1 ? items[0].value : nil }
            guard unique("state") == state, unique("handoff_id") == handoff, let receipt = unique("receipt") else { throw ClientError.invalid }
            await submit(action: "browser.complete", input: ["handoff_id": handoff, "receipt": receipt, "verifier": verifier])
        } catch { report(error) }
        nativeBrowser = nil
    }
}

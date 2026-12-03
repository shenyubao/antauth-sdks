import SwiftUI
import WebKit

/// The only embedded web surface in native authentication. It receives no session or transaction credential.
public struct AntAuthCaptchaView: UIViewRepresentable {
    public let url: URL
    public let completion: ([String: String]) -> Void
    public init(url: URL, completion: @escaping ([String: String]) -> Void) { self.url = url; self.completion = completion }
    public func makeCoordinator() -> Coordinator { Coordinator(url: url, completion: completion) }
    public func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration(); configuration.websiteDataStore = .nonPersistent()
        configuration.userContentController.add(context.coordinator, name: "antauthCaptcha")
        let view = WKWebView(frame: .zero, configuration: configuration); view.navigationDelegate = context.coordinator
        view.load(URLRequest(url: url)); return view
    }
    public func updateUIView(_ uiView: WKWebView, context: Context) {}
    public static func dismantleUIView(_ view: WKWebView, coordinator: Coordinator) { view.stopLoading(); view.configuration.userContentController.removeScriptMessageHandler(forName: "antauthCaptcha") }
    public final class Coordinator: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
        let url: URL; let completion: ([String: String]) -> Void; var finished = false
        init(url: URL, completion: @escaping ([String: String]) -> Void) { self.url = url; self.completion = completion }
        public func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            guard !finished, message.frameInfo.isMainFrame, message.frameInfo.securityOrigin.protocol == "https", message.frameInfo.securityOrigin.host == url.host, (message.frameInfo.securityOrigin.port == 0 ? 443 : message.frameInfo.securityOrigin.port) == (url.port ?? 443), let body = message.body as? [String: String], let token = body["token"], !token.isEmpty, token.count <= 2048 else { return }
            finished = true; completion(body)
        }
        public func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let target = navigationAction.request.url, target.scheme == "https", navigationAction.targetFrame?.isMainFrame != true || (target.host == url.host && (target.port ?? 443) == (url.port ?? 443) && target.path == url.path && target.user == nil && target.password == nil) else { decisionHandler(.cancel); return }
            decisionHandler(.allow)
        }
    }
}

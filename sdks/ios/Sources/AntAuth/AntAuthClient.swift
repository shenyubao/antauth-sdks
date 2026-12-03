import AntAuthAppAuth
import CryptoKit
import Security
import SwiftUI
import AntAuthSupport

struct StoredState: Codable {
    var issuer: String
    var client: String
    var phase: String
    var archive: Data?
    var subject: String?
}

/// MainActor and busy cover the full request + secure save: rotating requests never overlap.
@MainActor public final class AntAuthClient: ObservableObject {
    @Published public var status = "请登录"
    @Published public var busy = false
    var state: OIDAuthState?
    var validatedSubject: String?
    var flow: OIDExternalUserAgentSession?
    var agent: HTTPSUserAgent?
    var appleSignIn: AppleSignIn?
    var cancelRequested = false
    @Published public private(set) var userInfo: [String: Any]?
    public var grantedScope: String { authenticated ? state?.scope ?? "" : "" }
    public let configuration: AntAuthConfiguration
    let requestedScopes: [String]
    let issuer: String
    let publicOrigin: String
    let client: String
    let redirect: String
    let appleSource: String
    let http: URLSession
    let wechatAppID: String
    let wechatUniversalLink: String
    let secureStore: KeychainStore
    @Published public var transaction: NativeTransaction?
    @Published public var failure: AntAuthFailure?
    @Published public var authenticated = false
    var transactionToken: String?
    var nativeRequest: OIDAuthorizationRequest?
    var nativeBrowser: NativeBrowser?
    var nativeAppleTicket: String?
    var nativeAppleSource: String?
    var nativeWechatPair: String?
    var nativeWechatConfirmation: String?
    var emailReceipt: [String: Any]?
    var smsReceipt: [String: Any]?
    var pendingEmail: [String: Any]?
    var pendingSMS: [String: Any]?
    var smsChallengeId: String?
    var lastNativeAction: String?
    var wechatVerifier: String?
    var wechatPending: WechatNativeConfig?
    lazy var wechat = WechatSDKBridge { [weak self] kind, value, state in
        Task { @MainActor in await self?.wechatResponse(kind: kind, value: value, state: state) }
    }
    public var wechatAvailable: Bool {
        WechatSDKBridge.available() && wechatAppID.range(of: "^wx[A-Za-z0-9]{16}$", options: .regularExpression) != nil
            && URL(string: wechatUniversalLink)?.scheme == "https"
    }
    public var appleAvailable: Bool { UUID(uuidString: appleSource) != nil }

    public init(configuration: AntAuthConfiguration) {
        self.configuration = configuration
        requestedScopes = (configuration.scope ?? "openid profile email offline_access").split(whereSeparator: \.isWhitespace).map(String.init)
        issuer = configuration.issuer
        publicOrigin = configuration.authorizationOrigin ?? ""
        client = configuration.clientId
        redirect = configuration.redirectUri
        appleSource = configuration.appleSourceId ?? ""
        wechatAppID = configuration.wechatAppId ?? ""
        wechatUniversalLink = configuration.wechatUniversalLink ?? ""
        secureStore = KeychainStore(namespace: configuration.issuer + "|" + configuration.clientId)

        // No shared URL cache or cookies for bearer/revocation requests.
        let config = URLSessionConfiguration.ephemeral
        config.httpCookieStorage = nil
        config.urlCache = nil
        config.timeoutIntervalForRequest = 10
        http = URLSession(configuration: config, delegate: NoRedirects(), delegateQueue: nil)
        OIDURLSessionProvider.setSession(http)
        do {
            if let data = try secureStore.read() {
                let saved = try JSONDecoder().decode(StoredState.self, from: data)
                guard saved.issuer == issuer, saved.client == client, saved.phase == "ready", let archive = saved.archive,
                    let restored = try NSKeyedUnarchiver.unarchivedObject(ofClass: OIDAuthState.self, from: archive)
                else { clear("上次操作未完成，请重新登录"); return }
                guard let subject = saved.subject, !subject.isEmpty else { clear("请重新登录以验证身份。"); return }
                state = restored
                validatedSubject = subject
                authenticated = true
                status = "登录已恢复，可读取资料验证状态"
            }
        } catch { clear("安全存储不可用或已失效，请重新登录") }
    }
    func save(_ phase: String) throws {
        let archive = try state.map { try NSKeyedArchiver.archivedData(withRootObject: $0, requiringSecureCoding: true) }
        try secureStore.write(JSONEncoder().encode(StoredState(issuer: issuer, client: client, phase: phase, archive: archive, subject: validatedSubject)))
    }
    func clear(_ text: String) { userInfo = nil; state = nil; validatedSubject = nil; authenticated = false; transaction = nil; transactionToken = nil; nativeRequest = nil
        if secureStore.clear() { status = text } else { let error = AntAuthFailure(code: "secure_storage_unavailable", message: "无法确认本机安全存储清理。仅内存登录已清除，请解锁设备后重试。"); failure = error; status = error.message }
    }
    public func login(useApple: Bool = false, useWechat: Bool = false) {
        guard !busy else { return }
        failure = nil
        guard requestedScopes.contains("openid") else { status = "接入scope必须包含openid。"; return }
        guard state == nil else { status = "请先撤销当前应用登录"; return }
        guard !useApple || appleAvailable else { status = "请先配置 Apple 移动端身份源 ID"; return }
        guard client != "UNCONFIGURED", !issuer.contains("example.invalid"), let issuerURL = URL(string: issuer), issuerURL.scheme == "https",
            let redirectURL = URL(string: redirect), redirectURL.scheme == "https",
            let authorizationURL = expectedAuthorizationURL(issuerURL),
            let window = UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene }).flatMap(\.windows).first(where: \.isKeyWindow)
        else { status = "请先填写公开的应用与 HTTPS 回调配置"; return }
        guard !useWechat || wechatAvailable else { status = "请先配置微信 OpenSDK 和公开 AppID"; return }
        cancelRequested = false
        wechatVerifier = nil
        wechatPending = nil
        var parameters = useApple ? ["prompt": "consent", "apple_native": "1"] : ["prompt": "consent"]
        if useWechat {
            var random = [UInt8](repeating: 0, count: 32)
            guard SecRandomCopyBytes(kSecRandomDefault, random.count, &random) == errSecSuccess else { return }
            let verifier = urlBase64(Data(random))
            wechatVerifier = verifier
            parameters["wechat_challenge"] = urlBase64(Data(SHA256.hash(data: Data(verifier.utf8))))
        }
        busy = true; status = "正在连接认证服务"
        OIDAuthorizationService.discoverConfiguration(forIssuer: issuerURL) { [weak self] config, _ in
          Task { @MainActor in
            guard let self else { return }
            guard !self.cancelRequested else { self.busy = false; self.clear("已取消登录"); return }
            guard let config, config.discoveryDocument?.issuer == issuerURL,
                config.authorizationEndpoint == authorizationURL,
                config.tokenEndpoint.absoluteString == self.issuer + "/token"
            else { self.busy = false; self.status = "无法连接认证服务，请稍后重试"; return }
            do { try self.save("authorizing") }
            catch { self.busy = false; self.clear("安全存储不可用，请重试"); return }
            let request = OIDAuthorizationRequest(configuration: config, clientId: self.client, clientSecret: nil,
                scopes: self.requestedScopes, redirectURL: redirectURL, responseType: OIDResponseTypeCode,
                additionalParameters: parameters)
            let fragment: String?
            do {
                fragment = useApple ? try await self.appleHandoff(for: request, authorizationURL: authorizationURL, window: window) : nil
            } catch {
                self.busy = false
                self.clear("Apple 登录已取消或未完成，请重新登录")
                return
            }
            guard !self.cancelRequested else { self.busy = false; self.clear("已取消登录"); return }
            let agent = HTTPSUserAgent(window: window, redirectURL: redirectURL, appleHandoffFragment: fragment)
            self.agent = agent
            self.flow = OIDAuthState.authState(byPresenting: request, externalUserAgent: agent) { [weak self] state, _ in
              Task { @MainActor in
                guard let self else { return }
                defer { self.busy = false; self.flow = nil; self.agent = nil; self.wechatVerifier = nil; self.wechatPending = nil }
                guard let state, !self.requestedScopes.contains("offline_access") || state.refreshToken != nil else { self.clear("登录已取消或未完成，请重新登录"); return }
                self.state = state
                do { self.validatedSubject = try await self.verifyCurrentIdentity(nonce: request.nonce, expectedSubject: nil); self.authenticated = true; try self.save("ready"); self.status = "登录成功，可读取资料" }
                catch { self.clear("登录结果未能安全保存，请重新登录") }
              }
            }
          }
        }
    }
    public func cancel() {
        cancelRequested = true
        wechatVerifier = nil
        wechatPending = nil
        appleSignIn?.cancel()
        flow?.cancel()
    }

    func expectedAuthorizationURL(_ issuer: URL) -> URL? {
        guard var components = URLComponents(
            string: publicOrigin.isEmpty ? issuer.absoluteString : publicOrigin
        ), components.scheme == "https", components.host != nil,
            components.user == nil, components.password == nil,
            components.query == nil, components.fragment == nil,
            components.path == (publicOrigin.isEmpty ? "/oidc/" + client : "") ||
                !publicOrigin.isEmpty && components.path == "/"
        else { return nil }
        components.path = "/oidc/" + client + "/authorize"
        return components.url
    }

    func urlBase64(_ bytes: Data) -> String {
        bytes.base64EncodedString().replacingOccurrences(of: "+", with: "-")
            .replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }

    public func handleWechatURL(_ url: URL) {
        guard wechatAvailable, let universal = URL(string: wechatUniversalLink) else { return }
        if url.scheme == wechatAppID {
            _ = wechat.handle(url)
            return
        }
        let activity = NSUserActivity(activityType: NSUserActivityTypeBrowsingWeb)
        activity.webpageURL = url
        if url.scheme == universal.scheme && url.host == universal.host && url.path.hasPrefix(universal.path) {
            _ = wechat.handle(activity)
        } else {
            receiveWechatPair(url)
        }
    }

    public func handleWechatActivity(_ activity: NSUserActivity) {
        if let url = activity.webpageURL { handleWechatURL(url) }
    }

    func receiveWechatPair(_ url: URL) {
        guard let registered = URL(string: redirect), url.scheme == "https",
            url.host == registered.host, url.port == registered.port,
            url.path == "/mobile/ios/wechat", url.query == nil else { return }
        guard busy, wechatVerifier != nil, let fragment = url.fragment, fragment.count <= 800 else { return }
        var encoded = fragment.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        encoded += String(repeating: "=", count: (4 - encoded.count % 4) % 4)
        guard let data = Data(base64Encoded: encoded),
            let config = try? JSONDecoder().decode(WechatNativeConfig.self, from: data),
            config.appid == wechatAppID,
            config.scene.range(of: "^[A-Za-z0-9_-]{24}$", options: .regularExpression) != nil,
            wechat.registerAppID(wechatAppID, universalLink: wechatUniversalLink)
        else { status = "无法打开微信，请返回授权页面重试"; return }

        wechatPending = config
        let completion: @Sendable (Bool) -> Void = { [weak self] sent in
            Task { @MainActor in
                self?.status = sent ? "完成微信授权后返回认证页面" : "无法打开微信，请返回授权页面重试"
            }
        }
        if config.provider == "wechat_mobile" {
            wechat.authorizeState(config.scene, completion: completion)
        } else if config.provider == "wechat_mini_launch",
            config.original_id.range(of: "^gh_[A-Za-z0-9]{12}$", options: .regularExpression) != nil,
            config.page.range(of: "^[A-Za-z0-9_/-]+$", options: .regularExpression) != nil {
            wechat.launchUser(config.original_id, path: config.page + "?fromApp=1&scene=" + config.scene,
                              version: config.version == "develop" ? 1 : config.version == "trial" ? 2 : 0,
                              completion: completion)
        }
    }

    func wechatResponse(kind: String, value: String, state: String) async {
        if nativeWechatPair != nil { await nativeWechatResponse(kind: kind, value: value, state: state); return }
        guard let pending = wechatPending, let verifier = wechatVerifier, busy else { return }
        let action: String
        var body = ["scene": pending.scene]
        if kind == "mobile", pending.provider == "wechat_mobile", state == pending.scene, !value.isEmpty {
            action = "exchange"
            body["login_code"] = value
            body["native_verifier"] = verifier
            body["native_state"] = state
        } else if kind == "mini", pending.provider == "wechat_mini_launch" {
            if !value.isEmpty {
                guard let external = try? JSONDecoder().decode(WechatMiniReturn.self, from: Data(value.utf8)),
                    external.wechatScene == pending.scene else { return }
            }
            action = "native-return"
            body["verifier"] = verifier
        } else {
            status = "微信授权已取消，请返回认证页面"
            return
        }
        guard var endpoint = URLComponents(string: publicOrigin.isEmpty ? issuer : publicOrigin), endpoint.scheme == "https",
            endpoint.query == nil, endpoint.fragment == nil,
            endpoint.user == nil, endpoint.password == nil else { return }
        endpoint.path = "/api/auth/apps/" + client + "/wechat/pairs/" + action
        guard let url = endpoint.url else { return }
        do {
            let _: WechatNotice = try await postJSON(url, body)
            if wechatPending?.scene == pending.scene { status = "微信授权已完成，请返回认证页面确认" }
        } catch {
            if wechatPending?.scene == pending.scene { status = "微信授权未完成，请返回认证页面重试" }
        }
    }

    func appleHandoff(for request: OIDAuthorizationRequest, authorizationURL: URL, window: UIWindow) async throws -> String {
        guard let challenge = request.codeChallenge, let oidcState = request.state,
            let redirectURL = request.redirectURL,
            let appID = UUID(uuidString: client), let source = UUID(uuidString: appleSource),
            var endpoint = URLComponents(url: authorizationURL, resolvingAgainstBaseURL: false)
        else { throw ClientError.invalid }
        endpoint.path = "/api/auth/apps/\(appID.uuidString.lowercased())/social/\(source.uuidString.lowercased())/apple-native"
        guard let base = endpoint.url else { throw ClientError.invalid }
        let attempt: AppleAttempt = try await postJSON(base.appendingPathComponent("start"), [
            "code_challenge": challenge, "oidc_state": oidcState, "redirect_uri": redirectURL.absoluteString
        ])
        guard !cancelRequested else { throw CancellationError() }
        let panel = AppleSignIn(window: window)
        appleSignIn = panel
        defer { appleSignIn = nil }
        let credential = try await panel.authorize(state: attempt.state, nonce: attempt.nonce, scopes: attempt.scopes)
        guard !cancelRequested, credential.state == attempt.state, let data = credential.authorizationCode,
            let code = String(data: data, encoding: .utf8)
        else { throw ClientError.invalid }
        var body = ["state": attempt.state, "authorization_code": code]
        if let name = credential.fullName, attempt.scopes.contains("name") {
            body["display_name"] = String(PersonNameComponentsFormatter.localizedString(from: name, style: .default).prefix(100))
        }
        let handoff: AppleHandoff = try await postJSON(base.appendingPathComponent("exchange"), body)
        guard handoff.ticket.range(of: "^[A-Za-z0-9_-]{43}$", options: .regularExpression) != nil
        else { throw ClientError.invalid }
        var fragment = URLComponents()
        fragment.queryItems = [
            URLQueryItem(name: "apple_source", value: source.uuidString.lowercased()),
            URLQueryItem(name: "apple_ticket", value: handoff.ticket)
        ]
        guard let encoded = fragment.percentEncodedQuery else { throw ClientError.invalid }
        return encoded
    }

    func postJSON<T: Decodable>(_ url: URL, _ body: [String: String]) async throws -> T {
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONEncoder().encode(body)
        let (data, response) = try await http.data(for: request)
        guard (response as? HTTPURLResponse)?.statusCode == 200, data.count <= 65_536
        else { throw ClientError.invalid }
        return try JSONDecoder().decode(T.self, from: data)
    }

    struct AppleAttempt: Decodable {
        let state: String
        let nonce: String
        let scopes: [String]
    }

    struct AppleHandoff: Decodable { let ticket: String }
    public func profile(forceRefresh: Bool) {
        guard !busy else { return }
        guard let state else { status = "请先登录"; return }
        if forceRefresh && state.refreshToken == nil { status = "此短期登录没有刷新授权，请重新登录。"; return }
        failure = nil; busy = true; status = "正在验证登录状态"
        // Mark before allowing AppAuth to send a request. A process death forces fresh login.
        do { try save("refreshing") }
        catch { busy = false; clear("安全存储不可用，请重新登录"); return }
        if forceRefresh { state.setNeedsTokenRefresh() }
        state.performAction { [weak self] access, _, error in
          Task { @MainActor in
            guard let self else { return }
            guard error == nil, let access else { self.busy = false; self.clear("刷新结果未确定或授权失效，请重新登录"); return }
            do { self.validatedSubject = try await self.verifyCurrentIdentity(nonce: nil, expectedSubject: self.validatedSubject); try self.save("ready") }
            catch { self.busy = false; self.clear("登录结果未能安全保存，请重新登录"); return }
            await self.fetchProfile(access)
          }
        }
    }
    func fetchProfile(_ access: String) async {
        defer { busy = false }
        do {
            var request = URLRequest(url: URL(string: issuer + "/userinfo")!)
            request.setValue("Bearer " + access, forHTTPHeaderField: "Authorization")
            let (data, response) = try await http.data(for: request)
            guard let response = response as? HTTPURLResponse else { throw ClientError.invalid }
            if response.statusCode == 401 || response.statusCode == 403 { clear("应用登录已失效，请重新登录"); return }
            guard response.statusCode == 200, data.count <= 65_536,
                let user = try JSONSerialization.jsonObject(with: data) as? [String: Any], let sub = validatedSubject else { throw ClientError.invalid }
            guard user["sub"] as? String == sub else { clear("用户资料身份不匹配，请重新登录。"); return }
            try IDTokenValidator.validateUserInfo(subject: sub, userInfo: user)
            userInfo = user
            status = "已验证身份：" + ((user["name"] as? String) ?? sub)
        } catch { status = "无法读取资料，请检查网络后重试" }
    }
    func verifyCurrentIdentity(nonce: String?, expectedSubject: String?) async throws -> String {
        guard let token = state?.lastTokenResponse, let idToken = token.idToken, let access = token.accessToken else { throw ClientError.invalid }
        let claims = try await IDTokenValidator.validate(idToken: idToken, accessToken: access, issuer: issuer, clientId: client, nonce: nonce, expectedSubject: expectedSubject, session: http)
        guard let subject = claims["sub"] as? String else { throw ClientError.invalid }; return subject
    }
    public func revoke() {
        guard !busy else { return }
        guard let state else { clear("已清除本机登录"); return }
        guard let token = state.refreshToken ?? state.lastTokenResponse?.accessToken else { clear("已清除本机登录"); return }
        do { try save("revoking") }
        catch { clear("本机已退出，请在控制台检查服务端授权"); return }
        busy = true
        Task {
            var success = false
            do {
                var request = URLRequest(url: URL(string: issuer + "/revoke")!)
                request.httpMethod = "POST"
                request.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
                var form = URLComponents()
                form.queryItems = [URLQueryItem(name: "client_id", value: client), URLQueryItem(name: "token", value: token)]
                request.httpBody = form.percentEncodedQuery?.replacingOccurrences(of: "+", with: "%2B").data(using: .utf8)
                let (_, response) = try await http.data(for: request)
                success = (response as? HTTPURLResponse)?.statusCode == 200
            } catch { /* Never display network errors, response bodies or URLs. */ }
            busy = false
            clear(success ? "应用登录已撤销；系统浏览器的共享登录由认证中心管理" : "本机已退出，服务端撤销未确认；请在控制台撤销长期授权")
        }
    }
    enum ClientError: Error { case invalid }
}

final class NoRedirects: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
        newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) { completionHandler(nil) }
}

struct WechatNativeConfig: Decodable {
    let scene, appid, provider, original_id, page, version: String
}

struct WechatMiniReturn: Decodable { let wechatScene: String }
struct WechatNotice: Decodable { let message: String }

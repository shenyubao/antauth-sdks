import Foundation
import AntAuthAppAuth
import AuthenticationServices
import CryptoKit

extension AntAuthClient {
    public func start() async {
        guard !busy else { return }; busy = true; failure = nil; pendingEmail = nil; pendingSMS = nil; emailReceipt = nil; smsReceipt = nil; smsChallengeId = nil
        defer { busy = false }
        do {
            guard requestedScopes.contains("openid"), state == nil, let url = URL(string: issuer), url.scheme == "https", !issuer.contains("example.invalid"), let redirectURL = URL(string: redirect), redirectURL.scheme == "https" else { throw AntAuthFailure(code: "invalid_configuration", message: "请先填写实际的 HTTPS 应用配置，并退出已有登录。") }
            let config: OIDServiceConfiguration = try await withCheckedThrowingContinuation { continuation in
                OIDAuthorizationService.discoverConfiguration(forIssuer: url) { value, _ in
                    guard let value else { continuation.resume(throwing: AntAuthFailure(code: "network_unavailable", message: "无法发现认证服务。", retryable: true)); return }
                    continuation.resume(returning: value)
                }
            }
            guard config.discoveryDocument?.issuer == url, config.authorizationEndpoint == expectedAuthorizationURL(url), config.tokenEndpoint.absoluteString == issuer + "/token" else { throw AntAuthFailure(code: "invalid_configuration", message: "认证服务配置不匹配。") }
            let request = OIDAuthorizationRequest(configuration: config, clientId: client, clientSecret: nil, scopes: requestedScopes, redirectURL: redirectURL, responseType: OIDResponseTypeCode, additionalParameters: ["prompt": "consent"])
            nativeRequest = request
            var body: [String: Any] = ["client_id": client, "redirect_uri": redirect, "scope": requestedScopes.joined(separator: " "), "state": request.state ?? "", "nonce": request.nonce ?? "", "code_challenge": request.codeChallenge ?? "", "code_challenge_method": "S256", "prompt": "consent"]
            if let id = configuration.nativeClientId, !id.isEmpty { body["native_client_id"] = id }
            let value = try await transactionRequest(path: "", method: "POST", body: body)
            guard let token = value["transaction_token"] as? String, !token.isEmpty else { throw ClientError.invalid }
            transactionToken = token
            try await acceptTransaction(value)
        } catch { report(error) }
    }

    public func submit(action: String, input: [String: Any] = [:]) async {
        guard !busy, let transaction, transaction.actions.contains(action) else { return }
        busy = true; failure = nil; defer { busy = false }
        var input = input
        prepareInput(action: action, input: &input)
        lastNativeAction = action
        do {
            let value = try await transactionRequest(path: "/" + transaction.id + "/actions", method: "POST", body: ["request_id": UUID().uuidString, "expected_revision": transaction.revision, "action": action, "input": input])
            try await acceptTransaction(value)
        } catch { if (error as? AntAuthFailure)?.code == "invalid_input" { if action == "email.otp.request" { pendingEmail = nil }; if action == "sms.request" { pendingSMS = nil } }; report(error) }
    }

    public func refreshTransaction() async {
        guard !busy, let transaction else { return }; busy = true; defer { busy = false }
        do { try await acceptTransaction(transactionRequest(path: "/" + transaction.id, method: "GET", body: nil)) }
        catch { report(error) }
    }

    func acceptTransaction(_ response: [String: Any]) async throws {
        var safe = response; safe.removeValue(forKey: "transaction_token"); safe.removeValue(forKey: "authorization_response")
        transaction = NativeTransaction(value: safe)
        if lastNativeAction == "sms.request", let receipt = transaction?.result, let id = receipt["challenge_id"] as? String { smsChallengeId = id; smsReceipt = receipt }
        if lastNativeAction == "email.otp.request", let receipt = transaction?.result, receipt["request_id"] != nil { emailReceipt = receipt }
        if lastNativeAction == "email.otp.cancel" { pendingEmail = nil; emailReceipt = nil }
        if lastNativeAction == "sms.cancel" { pendingSMS = nil; smsChallengeId = nil; smsReceipt = nil }
        if let authorization = response["authorization_response"] as? [String: String] {
            guard let request = nativeRequest, authorization["state"] == request.state, authorization["iss"] == issuer, authorization["redirect_uri"] == redirect, let code = authorization["code"], !code.isEmpty else { throw ClientError.invalid }
            nativeRequest = nil; transactionToken = nil
            let auth = OIDAuthorizationResponse(request: request, parameters: ["code": code as NSString, "state": request.state! as NSString])
            guard let exchange = auth.tokenExchangeRequest() else { throw ClientError.invalid }
            try save("exchanging")
            let token: OIDTokenResponse = try await withCheckedThrowingContinuation { continuation in
                OIDAuthorizationService.perform(exchange, originalAuthorizationResponse: auth) { token, _ in
                    guard let token else { continuation.resume(throwing: AntAuthFailure(code: "restart_required", message: "登录结果未确定，请重新登录。")); return }
                    continuation.resume(returning: token)
                }
            }
            guard !requestedScopes.contains("offline_access") || token.refreshToken != nil else { throw AntAuthFailure(code: "consent_required", message: "本次未授予长期登录，请重新确认授权。") }
            state = OIDAuthState(authorizationResponse: auth, tokenResponse: token)
            do { validatedSubject = try await verifyCurrentIdentity(nonce: request.nonce, expectedSubject: nil); try save("ready"); authenticated = true; status = "登录成功" }
            catch { clear("身份校验或安全保存未完成，请重新登录。"); throw AntAuthFailure(code: "restart_required", message: "身份校验或安全保存未完成，请重新登录。") }
        } else if transaction?.type == "cancelled" { transactionToken = nil; nativeRequest = nil; status = "已取消登录" }
    }

    func transactionRequest(path: String, method: String, body: [String: Any]?) async throws -> [String: Any] {
        guard var base = URLComponents(string: publicOrigin.isEmpty ? issuer : publicOrigin), base.scheme == "https", base.user == nil, base.password == nil else { throw ClientError.invalid }
        base.path = "/api/auth/native/v1/apps/" + client + "/transactions" + path; base.query = nil; base.fragment = nil
        guard let url = base.url else { throw ClientError.invalid }
        var request = URLRequest(url: url); request.httpMethod = method
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        if !path.isEmpty, let token = transactionToken { request.setValue("Bearer " + token, forHTTPHeaderField: "Authorization") }
        if let body { request.httpBody = try JSONSerialization.data(withJSONObject: body) }
        let (data, response) = try await http.data(for: request)
        guard let response = response as? HTTPURLResponse, data.count <= 1_048_576 else { throw ClientError.invalid }
        guard (200..<300).contains(response.statusCode) else {
            let code = [400,422].contains(response.statusCode) ? "invalid_input" : response.statusCode == 409 ? "policy_changed" : response.statusCode == 429 ? "rate_limited" : response.statusCode == 410 ? "flow_expired" : "request_rejected"
            throw AntAuthFailure(code: code, message: response.statusCode == 409 ? "流程已更新，请刷新后继续；原操作不会自动重试。" : "认证请求未完成，请检查输入或重新登录。", retryable: response.statusCode >= 500)
        }
        guard let result = try JSONSerialization.jsonObject(with: data) as? [String: Any] else { throw ClientError.invalid }
        return result
    }
    func prepareInput(action: String, input: inout [String: Any]) {
        if let descriptor = (transaction?.data["actions"] as? [String: [String: Any]])?[action], let fields = descriptor["fields"] as? [[String: Any]] { for field in fields where field["automatic"] as? Bool == true { if let name = field["name"] as? String, let value = field["value"], !(value is NSNull) { input[name] = value } } }
        if action == "email.otp.request" {
            if let pendingEmail { for (key,value) in pendingEmail { input[key] = value } }
            else { input["request_id"] = input["request_id"] ?? UUID().uuidString; pendingEmail = input.filter { !["captcha_token", "captcha_challenge_id"].contains($0.key) } }
        } else if ["email.otp.verify", "email.otp.cancel"].contains(action), let pendingEmail { input["request_id"] = pendingEmail["request_id"]; if action == "email.otp.cancel" { input["email"] = pendingEmail["email"] } }
        if action == "sms.request" {
            if let pendingSMS { for (key,value) in pendingSMS { input[key] = value } }
            else { input["request_id"] = input["request_id"] ?? UUID().uuidString; input["issued_at"] = input["issued_at"] ?? ISO8601DateFormatter().string(from: Date()); pendingSMS = input.filter { !["captcha_token", "captcha_challenge_id"].contains($0.key) } }
        } else if action == "sms.cancel", let pendingSMS { for (key,value) in pendingSMS { input[key] = value } }
        if ["sms.login", "sms.register", "sms.password.reset"].contains(action), let id = smsChallengeId { input["challenge_id"] = id }
    }
    func report(_ error: Error) {
        let safe = error as? AntAuthFailure ?? AntAuthFailure(code: "network_unavailable", message: "操作未完成。请检查网络；确认原请求后再继续。", retryable: true)
        failure = safe; status = safe.message
    }
    public func restart() async { guard !busy, state == nil else { return }; transaction = nil; transactionToken = nil; nativeRequest = nil; nativeAppleTicket = nil; nativeAppleSource = nil; nativeWechatPair = nil; nativeWechatConfirmation = nil; await start() }
    public func cancelTransaction() async { await submit(action: "cancel") }
    public func logout() { revoke() }
    public func startBrowserLogout() {
        guard state != nil, var url = URLComponents(string: publicOrigin.isEmpty ? issuer : publicOrigin) else { status = "请先登录应用。"; return }
        url.path = "/oidc/" + client + "/logout"; url.fragment = nil
        url.queryItems = [URLQueryItem(name: "client_id", value: client)]
        guard let target = url.url else { return }
        UIApplication.shared.open(target) { [weak self] success in Task { @MainActor in self?.status = success ? "已打开认证中心退出确认；请在浏览器选择范围并确认。此处尚未确认服务端退出。" : "无法打开系统浏览器。" } }
    }
}

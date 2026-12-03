import SwiftUI
import CoreImage.CIFilterBuiltins

/// Ready-to-use native authentication. Account-management screens are intentionally separate.
public struct AntAuthView: View {
    @ObservedObject var client: AntAuthClient
    @State var action = "password.login"
    @State var values: [String: String] = [:]
    @State var accepted: Set<String> = []
    @State var proof: [String: String] = [:]
    @State var requestId = UUID().uuidString
    @State var captcha: URL?
    @State var savedRecovery = false
    @State var recoveryCodes: [String] = []
    public init(client: AntAuthClient) { self.client = client }
    var transaction: NativeTransaction? { client.transaction }
    var descriptors: [String: Any] { transaction?.data["actions"] as? [String: Any] ?? [:] }
    var selected: [String: Any] { descriptors[action] as? [String: Any] ?? [:] }
    var fields: [[String: Any]] { selected["fields"] as? [[String: Any]] ?? [] }
    var actions: [String] {
        (transaction?.actions ?? []).filter { name in
            if (context["account_link_pending"] as? [String: Any])?["decision"] as? String == "choice" { return false }
            if ["cancel", "browser.complete", "captcha.challenge", "identity.choose"].contains(name) || name.hasPrefix("apple.") || name.hasPrefix("wechat.") || name == "passkey.login.verify" || name == "passkey.register.verify" { return false }
            if ["email.otp.verify", "email.otp.cancel"].contains(name) && client.pendingEmail == nil { return false }
            if name == "email.otp.verify" && client.emailReceipt == nil { return false }
            if name == "email.otp.request" && client.emailReceipt != nil { return false }
            if name == "sms.cancel" && client.pendingSMS == nil { return false }
            if name == "sms.request", let receipt = client.smsReceipt, receipt["status"] as? String == "sent" { return false }
            if ["sms.login", "sms.register", "sms.password.reset"].contains(name) { let purpose = client.pendingSMS?["purpose"] as? String; return client.smsReceipt?["status"] as? String == "sent" && name == (purpose == "register" ? "sms.register" : purpose == "reset" ? "sms.password.reset" : "sms.login") }
            if name == "profile.skip" { return profile["can_skip"] as? Bool == true }
            if name == "password.renew" { return (context["password_renewal"] as? [String: Any])?["stage"] as? String == "change" }
            let pending = context["mfa_pending"] as? [String: Any] ?? [:]
            if name == "mfa.enroll" { return pending["must_enroll"] as? Bool == true && result["secret"] == nil }
            if name == "mfa.verify" { return pending["passkey_required"] as? Bool != true && (pending["must_enroll"] as? Bool != true || result["secret"] != nil) }
            return true
        }
    }
    var context: [String: Any] { transaction?.context ?? [:] }
    var result: [String: Any] { transaction?.result ?? [:] }
    var profile: [String: Any] { FormSemantics.profile(transaction) }
    var terms: [[String: Any]] { FormSemantics.terms(transaction, action: action) }
    func text(_ key: String) -> Binding<String> { Binding(get: { formValue(key) }, set: { values[key] = $0 }) }
    public var body: some View {
        NavigationStack {
            Form {
                Section {
                    Text(context["app_name"] as? String ?? "AntAuth").font(.title2)
                    Text(client.status).accessibilityIdentifier("auth-status")
                    if let failure = client.failure { Text(failure.message).foregroundStyle(.red).accessibilityLabel("认证错误") }
                }
                if client.authenticated {
                    Section("登录已完成") {
                        Button("读取资料") { client.profile(forceRefresh: false) }
                        Button("刷新并验证登录") { client.profile(forceRefresh: true) }
                        Button("在认证中心选择退出范围") { client.startBrowserLogout() }
                        Button("撤销应用登录", role: .destructive) { client.logout() }
                    }
                } else if transaction == nil {
                    Section {
                        Button("在应用内登录") { Task { await client.start() } }
                        Button("使用系统浏览器登录") { client.login() }
                        if client.appleAvailable { AppleSignInButton(enabled: !client.busy) { client.login(useApple: true) }.frame(height: 44) }
                        if client.wechatAvailable { Button("使用微信登录") { client.login(useWechat: true) } }
                    }
                } else {
                    Section(stepTitle(transaction?.type ?? "")) {
                        if transaction?.type == "login" {
                            if context["home_realm_enabled"] as? Bool == true { Button("通过企业邮箱登录") { if let window = window { Task { await client.startExternal(input: ["purpose": "provider"], window: window) } } } }
                            if let sources = context["native_sources"] as? [[String: Any]] { ForEach(sources.indices, id: \.self) { index in
                                let source = sources[index]
                                if source["provider"] as? String == "apple_native" { Button(client.nativeAppleTicket == nil ? "使用Apple登录" : "继续Apple登录") { if let window = window { Task { await client.signInWithApple(sourceId: source["id"] as? String ?? "", window: window, captchaProof: proof) } } } }
                            } }
                            if client.wechatAvailable, let sources = context["social_sources"] as? [[String: Any]] { ForEach(sources.indices, id: \.self) { index in let source = sources[index]; if ["wechat_mobile", "wechat_mini_launch"].contains(source["provider"] as? String ?? "") { Button(source["name"] as? String ?? "使用微信登录") { Task { await client.signInWithWechat(sourceId: source["id"] as? String ?? "") } } } } }
                            if let confirmation = client.nativeWechatConfirmation { Text("微信确认码：" + confirmation); Button("确认微信登录") { Task { await client.confirmWechat(captchaProof: proof) } } }
                        }
                        if !actions.isEmpty {
                            Picker("操作", selection: $action) { ForEach(actions, id: \.self) { item in Text(label(item)).tag(item) } }
                        }
                        ForEach(fields.indices, id: \.self) { index in field(fields[index]) }
                        if action == "email.consume" { TextField("粘贴完整邮件验证或找回链接", text: text("email_link")).textInputAutocapitalization(.never).autocorrectionDisabled().privacySensitive() }
                        if needsPasswordConfirmation, let requirements = context["password_requirements"] as? [String] { ForEach(requirements, id: \.self) { Text($0).font(.footnote) } }
                        if needsPasswordConfirmation { SecureField("确认新密码", text: text("local_confirmation")).privacySensitive() }
                        if let pending = context["account_link_pending"] as? [String: Any] {
                            Text(pending["source_name"] as? String ?? "外部身份已验证")
                            if pending["decision"] as? String == "choice" {
                                if pending["can_bind"] as? Bool != false { Button("关联已有账号") { chooseIdentity("existing") } }
                                if pending["can_create"] as? Bool == true { Button("创建独立账号") { chooseIdentity("create") } }
                            } else {
                                Text("请使用允许的登录方式重新验证已有账号。")
                                if let name = pending["account_name"] as? String { Text("当前账号：" + name) }
                                Button("确认关联此账号") { chooseIdentity("confirm") }.disabled(pending["can_confirm"] as? Bool != true)
                                Button("重新验证其他账号") { chooseIdentity("existing") }
                            }
                            Button("取消本次关联") { chooseIdentity("cancel") }
                        }
                        if action == "mfa.verify", let secret = result["secret"] as? String {
                            if let qr = qrImage(secret) { Image(uiImage: qr).interpolation(.none).resizable().scaledToFit().frame(maxWidth: 220).accessibilityLabel("验证器二维码") }
                            Text("验证器密钥：" + secret).privacySensitive().textSelection(.enabled)
                        }
                        if ["register.email", "sms.register", "agreements.accept"].contains(action) {
                            ForEach(terms.indices, id: \.self) { index in
                                let term = terms[index]; let id = term["id"] as? String ?? ""
                                Toggle(term["title"] as? String ?? "服务协议", isOn: Binding(get: { accepted.contains(id) }, set: { if $0 { accepted.insert(id) } else { accepted.remove(id) } }))
                                if let content = term["content"] as? String, !content.isEmpty { Text(content).font(.footnote) }
                                if let raw = term["url"] as? String, let url = URL(string: raw), url.scheme == "https" { Link("阅读协议", destination: url) }
                            }
                        }
                        if ["profile.update", "register.email", "sms.register"].contains(action) {
                            ForEach(publicFields.indices, id: \.self) { index in
                                let item = publicFields[index]; let key = item["key"] as? String ?? ""
                                field(["name": "custom_data." + key, "label": item["label"] as? String ?? "资料", "type": item["data_type"] as? String ?? "string", "options": (item["rules"] as? [String: Any])?["options"] ?? []])
                            }
                        }
                        if action == "profile.update", let builtins = profile["builtin_profile"] as? [String: [String: Any]] {
                            ForEach(["name", "description", "username", "email", "phone"], id: \.self) { key in
                                if builtins[key]?["visible"] as? Bool == true {
                                    if builtins[key]?["editable"] as? Bool == true { TextField(fieldLabel(key), text: text(key)) }
                                    else { Text(fieldLabel(key) + "：" + String(describing: profile[key] ?? "—")) }
                                }
                            }
                        }
                        if transaction?.type == "consent" { Button("取消授权", role: .cancel) { Task { await client.submit(action: "consent.approve", input: ["approve": false]) } } }
                        if transaction?.type == "consent", let scopes = context["scope"] as? [String] { ForEach(scopes, id: \.self) { Text("✓ " + scopeLabel($0)) } }
                        if let sources = context["social_sources"] as? [[String: Any]], action == "browser.start" { Picker("身份来源", selection: text("provider_id")) { Text("请选择").tag(""); ForEach(sources.indices, id: \.self) { index in Text(sources[index]["name"] as? String ?? "外部身份来源").tag(sources[index]["id"] as? String ?? "") } } }
                        if !recoveryCodes.isEmpty {
                            let codes = recoveryCodes
                            Text(codes.joined(separator: "\n")).font(.system(.body, design: .monospaced)).privacySensitive().textSelection(.enabled)
                            Toggle("我已安全保存恢复码", isOn: $savedRecovery)
                        }
                        if !actions.isEmpty { Button(label(action)) { perform() }.disabled(client.busy || (!recoveryCodes.isEmpty && !savedRecovery)) }
                        if transaction?.actions.contains("captcha.challenge") == true { Button("完成人机验证") { Task { await client.submit(action: "captcha.challenge", input: ["action": action.contains("register") ? "register" : action.contains("email") ? "email" : "login"]); openCaptcha() } } }
                    }
                    Section {
                        Button("刷新当前步骤") { Task { await client.refreshTransaction() } }.disabled(!recoveryCodes.isEmpty && !savedRecovery)
                        Button("重新开始登录") { Task { await client.restart() } }
                        Button("取消登录", role: .cancel) { Task { await client.cancelTransaction() } }
                    }
                }
            }.disabled(client.busy).navigationTitle("身份认证")
                .onChange(of: transaction?.revision) { _, _ in
                    clearSecretValues(); proof = [:]; accepted = []; if let codes = result["recovery_codes"] as? [String], codes != recoveryCodes { recoveryCodes = codes; savedRecovery = false }
                    if result["secret"] != nil { action = "mfa.verify" } else if !actions.contains(action) { action = preferredAction }
                }
                .onChange(of: action) { _, _ in clearSecretValues() }
                .sheet(isPresented: Binding(get: { captcha != nil }, set: { if !$0 { captcha = nil } })) {
                    if let url = captcha { NavigationStack { AntAuthCaptchaView(url: url) { value in proof = ["captcha_challenge_id": value["challenge_id"] ?? "", "captcha_token": value["token"] ?? ""]; captcha = nil }.navigationTitle("人机验证").toolbar { Button("取消") { captcha = nil } } } }
                }
        }
    }
    var preferredAction: String { if client.emailReceipt != nil && actions.contains("email.otp.verify") { return "email.otp.verify" }; if let purpose = client.pendingSMS?["purpose"] as? String { let candidate = purpose == "register" ? "sms.register" : purpose == "reset" ? "sms.password.reset" : "sms.login"; if actions.contains(candidate) { return candidate } }; return ["password.login", "email.otp.request", "sms.request", "passkey.login.options", "browser.start", "register.email", "mfa.enroll", "mfa.verify", "password.renew", "agreements.accept", "profile.update", "consent.approve", "email.request", "email.consume"].first { actions.contains($0) } ?? actions.first ?? "" }
    var publicFields: [[String: Any]] { FormSemantics.fields(transaction, action: action) }
    @ViewBuilder func field(_ item: [String: Any]) -> some View {
        let name = item["name"] as? String ?? ""; let rawLabel = item["label"] as? String ?? ""; let title = rawLabel.isEmpty || rawLabel == name ? fieldLabel(name) : rawLabel; let type = item["type"] as? String ?? "string"
        if item["hidden"] as? Bool != true && !["challenge_id", "request_id", "issued_at", "terms_revision", "position", "directory_version", "choice_id", "accepted_terms", "custom_data", "credential", "options", "provider_id", "token"].contains(name) && !(transaction?.type == "consent" && name == "approve") && !(action == "email.consume" && name == "purpose") && !(action == "profile.update" && ["name", "description"].contains(name)) {
            if type == "boolean" && name.hasPrefix("custom_data.") { Picker(title, selection: text(name)) { Text("未设置").tag(""); Text("是").tag("true"); Text("否").tag("false") } }
            else if type == "boolean" || name == "approve" { Toggle(title, isOn: Binding(get: { name == "approve" ? values[name] != "false" : formValue(name) == "true" }, set: { values[name] = String($0) })) }
            else if let options = item["options"] as? [String], !options.isEmpty { Picker(title, selection: text(name)) { Text("请选择").tag(""); ForEach(options, id: \.self) { Text(optionLabel($0)).tag($0) } } }
            else if type == "password" || ["password", "new_password", "confirmation", "verification_code", "code", "token", "mfa_code"].contains(name) { SecureField(title, text: text(name)).privacySensitive().textInputAutocapitalization(.never) }
            else { TextField(title, text: text(name)).keyboardType(type == "number" ? .decimalPad : .default).textInputAutocapitalization(.never).autocorrectionDisabled() }
        }
    }
    func perform() {
        if !recoveryCodes.isEmpty && !savedRecovery { client.report(AntAuthFailure(code: "recovery_confirmation_required", message: "请先安全保存恢复码并确认。")); return }
        if ["register.email", "sms.register", "agreements.accept"].contains(action), terms.contains(where: { $0["required"] as? Bool == true && !accepted.contains($0["id"] as? String ?? "") }) { client.report(FormSemantics.invalid); return }
        if needsPasswordConfirmation, values["local_confirmation"] != (values["new_password"] ?? values["password"]) { client.report(AntAuthFailure(code: "invalid_input", message: "两次密码不一致。")); return }
        if action == "email.consume" { Task { await client.consumeEmailLink(formValue("email_link"), password: values["password"]) }; return }
        let names = Set(fields.compactMap { $0["name"] as? String })
        var input: [String: Any] = values.filter { names.contains($0.key) && !$0.key.hasPrefix("custom_data.") }
        for (key, value) in proof { input[key] = value }
        if action.hasPrefix("email.otp.") || ["sms.request", "sms.cancel"].contains(action) { input["request_id"] = (result["request_id"] as? String) ?? requestId }
        if ["sms.request", "sms.cancel"].contains(action) { input["issued_at"] = ISO8601DateFormatter().string(from: Date()) }
        if ["mfa.enroll", "mfa.verify", "sms.login", "sms.register", "sms.password.reset"].contains(action), let id = (action.hasPrefix("mfa.") ? (context["mfa_pending"] as? [String: Any])?["challenge_id"] : result["challenge_id"]) { input["challenge_id"] = id }
        if action == "consent.approve" { input["approve"] = values["approve"] != "false" }
        if ["register.email", "sms.register", "agreements.accept"].contains(action) { input["accepted_terms"] = Array(accepted); input["terms_revision"] = (context["branding"] as? [String: Any])?["terms_revision"] ?? 0; input["agreement_locale"] = "zh-CN" }
        if action == "identity.choose", let pending = context["account_link_pending"] as? [String: Any] { input["choice_id"] = pending["request_id"] }
        if action == "agreements.accept" { input["position"] = context["agreement_position"] ?? "login" }
        if action.hasPrefix("profile.") { input["directory_version"] = profile["directory_version"] ?? 0 }
        if action == "profile.update" || action.contains("register") {
            var custom: [String: Any] = [:]
            do { for field in publicFields {
                guard let key = field["key"] as? String else { continue }
                let original = (profile["custom_data"] as? [String: Any])?[key] ?? field["default_value"]
                let text = values["custom_data." + key] ?? ((original is NSNull) ? "" : original.map { String(describing: $0) } ?? "")
                if text.isEmpty && field[action.contains("register") ? "registration_required" : "login_required"] as? Bool != true { custom[key] = NSNull(); continue }
                custom[key] = try FormSemantics.typedValue(text, field: field)
            }} catch { client.report(error); return }
            input["custom_data"] = custom
            if action == "profile.update", let builtins = profile["builtin_profile"] as? [String: [String: Any]] {
                for key in ["name", "description"] where builtins[key]?["editable"] as? Bool == true { input[key] = values[key] ?? profile[key] ?? "" }
            }
        }
        if action.hasPrefix("passkey.") && action.hasSuffix(".options"), let window = window { Task { await client.signInWithPasskey(window: window, register: action.contains("register"), input: input) }; return }
        if action == "browser.start" { input["purpose"] = "provider"; input["provider_id"] = values["provider_id"] ?? "" }
        if action == "browser.start", let window = UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene }).flatMap(\.windows).first(where: \.isKeyWindow) { Task { await client.startExternal(input: input, window: window) }; return }
        Task { await client.submit(action: action, input: input); values = values.filter { !["password", "new_password", "code", "verification_code", "token", "mfa_code"].contains($0.key) } }
    }
    func openCaptcha() { guard let value = client.transaction?.result["challenge_url"] as? String, let url = URL(string: value), url.scheme == "https", [URL(string: client.configuration.issuer)?.host, URL(string: client.configuration.authorizationOrigin ?? "")?.host].contains(url.host) else { return }; captcha = url }
    func label(_ value: String) -> String { ["password.login": "登录", "register.email": "邮箱注册", "email.request": "发送验证邮件", "email.consume": "验证邮件链接", "email.otp.request": "发送邮箱验证码", "email.otp.verify": "验证邮箱验证码", "email.otp.cancel": "取消原邮件请求", "sms.cancel": "取消原短信请求", "sms.request": "发送短信", "sms.login": "短信登录", "sms.register": "手机号注册", "sms.password.reset": "重置密码", "mfa.enroll": "设置验证器", "mfa.verify": "完成附加验证", "password.renew": "更新密码", "profile.update": "保存并继续", "profile.skip": "跳过可选资料", "agreements.accept": "同意协议", "consent.approve": "确认授权", "identity.choose": "确认账号关联", "passkey.login.options": "使用Passkey", "passkey.register.options": "创建Passkey", "browser.start": "外部身份登录"][value] ?? "继续认证" }
    func stepTitle(_ value: String) -> String { ["login": "登录或注册", "mfa": "附加验证", "password_renewal": "更新密码", "account_link": "关联账号", "agreements": "服务协议", "profile": "补全资料", "consent": "授权应用", "complete": "认证完成", "cancelled": "已取消"][value] ?? "继续认证" }
    var window: UIWindow? { UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene }).flatMap(\.windows).first(where: \.isKeyWindow) }
    var needsPasswordConfirmation: Bool { ["register.email", "sms.register", "sms.password.reset", "password.renew", "email.consume"].contains(action) && fields.contains { ["password", "new_password"].contains($0["name"] as? String ?? "") } }
    func clearSecretValues() { for key in ["password", "new_password", "local_confirmation", "code", "verification_code", "token", "mfa_code", "email_link"] { values.removeValue(forKey: key) } }
    func formValue(_ key: String) -> String { if let value = values[key] { return value }; if key.hasPrefix("custom_data.") { let fieldKey = String(key.dropFirst(12)); let value = (profile["custom_data"] as? [String: Any])?[fieldKey] ?? publicFields.first { $0["key"] as? String == fieldKey }?["default_value"]; if let value, !(value is NSNull) { return String(describing: value) } }; return "" }
    func chooseIdentity(_ choice: String) { guard let pending = context["account_link_pending"] as? [String: Any], let id = pending["request_id"] as? String else { return }; var input: [String: Any] = ["choice_id": id, "action": choice]; if choice == "create" { for (key,value) in proof { input[key] = value } }; Task { await client.submit(action: "identity.choose", input: input) } }
    func optionLabel(_ value: String) -> String { ["login":"登录已有账号", "register":"注册新账号", "reset":"找回或重置密码", "verify":"验证邮箱", "totp":"验证器验证码", "recovery":"恢复码", "existing":"验证已有账号", "create":"创建独立账号", "confirm":"确认关联", "cancel":"取消"][value] ?? value }
    func fieldLabel(_ key: String) -> String { ["name":"姓名", "username":"用户名", "email":"邮箱", "phone":"手机号", "description":"资料说明", "identifier":"用户名、邮箱或手机号", "password":"密码", "new_password":"新密码", "verification_code":"验证码", "code":"验证器验证码或恢复码", "method":"验证方式", "mfa_method":"附加验证方式", "mfa_code":"附加验证码", "token":"邮件验证凭据", "purpose":"用途", "approve":"同意应用访问", "action":"选择操作"][key] ?? "资料" }
    func scopeLabel(_ key: String) -> String { ["openid":"确认你的身份", "profile":"读取基本资料", "email":"读取邮箱", "phone":"读取手机号", "offline_access":"在你离线时维持应用登录"][key] ?? key }
    func qrImage(_ secret: String) -> UIImage? { let filter = CIFilter.qrCodeGenerator(); filter.message = Data(("otpauth://totp/AntAuth?secret=" + secret + "&issuer=AntAuth").utf8); guard let image = filter.outputImage, let cg = CIContext().createCGImage(image.transformed(by: CGAffineTransform(scaleX: 8, y: 8)), from: image.extent.applying(CGAffineTransform(scaleX: 8, y: 8))) else { return nil }; return UIImage(cgImage: cg) }
}

import Foundation
extension AntAuthClient {
    /// A full mail link is parsed inside the native SDK; the user never edits a protocol token.
    public func consumeEmailLink(_ raw: String, password: String? = nil) async {
        do {
            guard let url = URLComponents(string: raw.trimmingCharacters(in: .whitespacesAndNewlines)), let source = URLComponents(string: publicOrigin.isEmpty ? issuer : publicOrigin), url.scheme == "https", url.host == source.host, url.port == source.port, url.user == nil, url.password == nil, url.path == "/auth/" + client, let fragment = url.fragment else { throw ClientError.invalid }
            let items = URLComponents(string: "https://mail.invalid/?" + fragment)?.queryItems ?? []
            func unique(_ key: String) -> String? { let values = items.filter { $0.name == key }; return values.count == 1 ? values[0].value : nil }
            guard let action = unique("action"), ["verify", "reset"].contains(action), let token = unique("token"), (32...200).contains(token.count) else { throw ClientError.invalid }
            var input: [String: Any] = ["purpose": action, "token": token]
            if action == "reset" { guard let password, !password.isEmpty else { throw ClientError.invalid }; input["password"] = password }
            await submit(action: "email.consume", input: input)
        } catch { report(AntAuthFailure(code: "invalid_email_link", message: "邮件链接与当前应用不匹配或已经失效。请粘贴完整链接；找回密码时填写新密码。")) }
    }
}

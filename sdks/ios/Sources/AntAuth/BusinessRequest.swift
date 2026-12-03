import Foundation
import AntAuthAppAuth

public struct AntAuthAPIResponse { public let status: Int; public let data: Any }
extension AntAuthClient {
    /// Credentials remain native. API destinations must be configured by the host application.
    public func request(apiName: String, path: String, method: String = "GET", headers: [String: String] = [:], body: Any? = nil) async throws -> AntAuthAPIResponse {
        guard !busy, authenticated, validatedSubject != nil, let state, let raw = configuration.apis?[apiName], let base = URLComponents(string: raw), base.scheme == "https", base.host != nil, base.user == nil, base.password == nil, base.query == nil, base.fragment == nil, base.path.isEmpty || base.path == "/", path.hasPrefix("/"), !path.hasPrefix("//"), !path.contains("\\"), let url = URL(string: raw.trimmingCharacters(in: CharacterSet(charactersIn: "/")) + path), url.scheme == base.scheme, url.host == base.host, url.port == base.port, ["GET", "POST", "PUT", "PATCH", "DELETE"].contains(method.uppercased()), !headers.keys.contains(where: { ["authorization", "cookie", "host", "referer"].contains($0.lowercased()) }) else { throw AntAuthFailure(code: "invalid_request", message: "业务请求地址或参数不在已配置范围内。") }
        busy = true; defer { busy = false }
        try save("refreshing")
        let access: String
        do { access = try await withCheckedThrowingContinuation { continuation in
            state.performAction { access, _, error in
                guard error == nil, let access else { continuation.resume(throwing: AntAuthFailure(code: "restart_required", message: "登录授权已失效，请重新登录。")); return }
                continuation.resume(returning: access)
            }
        }
        } catch { clear("刷新结果未确定，请重新登录。"); throw AntAuthFailure(code: "restart_required", message: "刷新结果未确定，请重新登录。") }
        do { validatedSubject = try await verifyCurrentIdentity(nonce: nil, expectedSubject: validatedSubject); try save("ready") } catch { clear("安全存储不可用，请重新登录。"); throw AntAuthFailure(code: "secure_storage_unavailable", message: "安全存储不可用。") }
        var request = URLRequest(url: url); request.httpMethod = method.uppercased()
        for (key, value) in headers { request.setValue(value, forHTTPHeaderField: key) }
        request.setValue("Bearer " + access, forHTTPHeaderField: "Authorization")
        if let body { let data = try JSONSerialization.data(withJSONObject: body, options: [.fragmentsAllowed]); guard data.count <= 1_048_576 else { throw AntAuthFailure(code: "request_too_large", message: "请求内容过大。") }; request.httpBody = data; request.setValue("application/json", forHTTPHeaderField: "Content-Type") }
        let (data, response) = try await http.data(for: request)
        guard let response = response as? HTTPURLResponse, !(300..<400).contains(response.statusCode), data.count <= 2_097_152 else { throw AntAuthFailure(code: "request_rejected", message: "业务服务响应无效。") }
        if response.statusCode == 401 { clear("应用授权已失效，请重新登录。") }
        let decoded: Any = data.isEmpty ? NSNull() : (try? JSONSerialization.jsonObject(with: data, options: [.fragmentsAllowed])) ?? String(data: data, encoding: .utf8) ?? ""
        return AntAuthAPIResponse(status: response.statusCode, data: decoded)
    }
}

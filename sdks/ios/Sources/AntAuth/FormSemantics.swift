import Foundation

enum FormSemantics {
    static func profile(_ transaction: NativeTransaction?) -> [String: Any] { transaction?.data["profile"] as? [String: Any] ?? [:] }
    static func terms(_ transaction: NativeTransaction?, action: String) -> [[String: Any]] {
        let context = transaction?.context ?? [:]
        let position = action.contains("register") ? "register" : context["agreement_position"] as? String ?? "login"
        return (((context["branding"] as? [String: Any])?["terms"] as? [[String: Any]]) ?? []).filter { ($0["positions"] as? [String] ?? []).contains(position) }
    }
    static func fields(_ transaction: NativeTransaction?, action: String) -> [[String: Any]] {
        let registration = action.contains("register")
        let raw = registration ? transaction?.context["public_fields"] as? [[String: Any]] ?? [] : profile(transaction)["fields"] as? [[String: Any]] ?? []
        return raw.filter { ($0[registration ? "registration" : "profile"] as? Bool) == true }
    }
    static func typedValue(_ value: String, field: [String: Any]) throws -> Any {
        let rules = field["rules"] as? [String: Any] ?? [:]
        switch field["data_type"] as? String ?? "string" {
        case "boolean": guard let result = Bool(value) else { throw invalid }; return result
        case "number": guard let result = Double(value), result.isFinite, result >= (rules["minimum"] as? Double ?? -.infinity), result <= (rules["maximum"] as? Double ?? .infinity) else { throw invalid }; return result
        case "enum": guard (rules["options"] as? [String] ?? []).contains(value) else { throw invalid }; return value
        case "date": guard value.range(of: #"^\d{4}-\d{2}-\d{2}$"#, options: .regularExpression) != nil else { throw invalid }; return value
        case "datetime": guard ISO8601DateFormatter().date(from: value) != nil else { throw invalid }; return value
        default: guard value.count >= (rules["min_length"] as? Int ?? 0), value.count <= (rules["max_length"] as? Int ?? 4000) else { throw invalid }; return value
        }
    }
    static var invalid: AntAuthFailure { AntAuthFailure(code: "invalid_input", message: "请检查资料类型、必填项和允许范围。") }
}

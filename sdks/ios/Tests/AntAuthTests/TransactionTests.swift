import XCTest
@testable import AntAuth
final class TransactionTests: XCTestCase {
    func testPublicSnapshotHasRevisionAndActions() {
        let value = NativeTransaction(value: ["transaction_id": "t", "revision": 7, "step": ["type": "mfa", "allowed_actions": ["mfa.verify"], "data": ["context": ["app_name": "Example"]]]])
        XCTAssertEqual(value.revision, 7)
        XCTAssertEqual(value.actions, ["mfa.verify"])
        XCTAssertEqual(value.type, "mfa")
    }
    func testBase64URLRoundTrip() {
        let value = Data([0, 1, 252, 255])
        XCTAssertEqual(Data.base64URL(value.base64URL), value)
    }
    func testProfileAndTermsUsePolicySnapshots() throws {
        let transaction = NativeTransaction(value: ["step": ["data": ["context": ["agreement_position": "login", "branding": ["terms": [["id": "login", "positions": ["login"], "required": true], ["id": "register", "positions": ["register"]]]]], "profile": ["directory_version": 19, "can_skip": false, "fields": [["key": "age", "profile": true]]], "result": ["directory_version": 0]]]])
        XCTAssertEqual(FormSemantics.profile(transaction)["directory_version"] as? Int, 19)
        XCTAssertEqual(FormSemantics.terms(transaction, action: "agreements.accept").first?["id"] as? String, "login")
        XCTAssertEqual(FormSemantics.terms(transaction, action: "register.email").first?["id"] as? String, "register")
        XCTAssertEqual(FormSemantics.fields(transaction, action: "profile.update").first?["key"] as? String, "age")
    }
    func testTypedProfileValuesRejectInvalidPolicyInput() throws {
        XCTAssertEqual(try FormSemantics.typedValue("false", field: ["data_type": "boolean"]) as? Bool, false)
        XCTAssertEqual(try FormSemantics.typedValue("21", field: ["data_type": "number", "rules": ["minimum": 18.0]]) as? Double, 21)
        XCTAssertThrowsError(try FormSemantics.typedValue("10", field: ["data_type": "number", "rules": ["minimum": 18.0]]))
        XCTAssertThrowsError(try FormSemantics.typedValue("admin", field: ["data_type": "enum", "rules": ["options": ["member"]]]))
        XCTAssertEqual(try FormSemantics.typedValue("2026-12-03", field: ["data_type": "date"]) as? String, "2026-12-03")
    }
}

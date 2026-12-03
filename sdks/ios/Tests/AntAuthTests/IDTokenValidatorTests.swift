import Foundation
import XCTest
@testable import AntAuth

final class IDTokenValidatorTests: XCTestCase {
    private func fixture() throws -> [String: Any] {
        let path = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("Fixtures/id-tokens.json")
        return try XCTUnwrap(JSONSerialization.jsonObject(with: Data(contentsOf: path)) as? [String: Any])
    }

    func testRealRSASignaturesAndBoundClaims() throws {
        let fixture = try fixture()
        let cases = try XCTUnwrap(fixture["cases"] as? [[String: Any]])
        for value in cases {
            let expected = value["valid"] as? Bool == true
            do {
                let claims = try IDTokenValidator.validate(idToken: value["token"] as! String, accessToken: fixture["accessToken"] as! String, issuer: fixture["issuer"] as! String, clientId: fixture["clientId"] as! String, nonce: value["nonce"] as? String, expectedSubject: value["expectedSubject"] as? String, jwks: fixture["jwks"] as! [String: Any], now: Date(timeIntervalSince1970: fixture["now"] as! Double))
                XCTAssertTrue(expected, value["name"] as! String)
                XCTAssertEqual(claims["sub"] as? String, fixture["subject"] as? String)
            } catch {
                XCTAssertFalse(expected, value["name"] as! String)
            }
        }
    }

    func testDuplicateKeyAndUserInfoSubject() throws {
        let fixture = try fixture()
        let original = fixture["jwks"] as! [String: Any]
        let keys = original["keys"] as! [[String: Any]]
        let token = (fixture["cases"] as! [[String: Any]])[0]["token"] as! String
        XCTAssertThrowsError(try IDTokenValidator.validate(idToken: token, accessToken: fixture["accessToken"] as! String, issuer: fixture["issuer"] as! String, clientId: fixture["clientId"] as! String, nonce: "fixture-nonce", jwks: ["keys": keys + keys], now: Date(timeIntervalSince1970: fixture["now"] as! Double)))
        XCTAssertNoThrow(try IDTokenValidator.validateUserInfo(subject: "fixture-subject", userInfo: ["sub": "fixture-subject"]))
        XCTAssertThrowsError(try IDTokenValidator.validateUserInfo(subject: "fixture-subject", userInfo: ["sub": "other"]))
    }
}

import Foundation
import UIKit
import CryptoKit

extension AntAuthClient {
    public func signInWithApple(sourceId: String, window: UIWindow, captchaProof: [String: String] = [:]) async {
        if let ticket = nativeAppleTicket, nativeAppleSource == sourceId {
            var input: [String: Any] = ["source_id": sourceId, "ticket": ticket]
            for (key,value) in captchaProof { input[key] = value }
            await submit(action: "apple.complete", input: input)
            if failure == nil { nativeAppleTicket = nil; nativeAppleSource = nil }
            return
        }
        await submit(action: "apple.start", input: ["source_id": sourceId])
        guard failure == nil, let result = transaction?.result, let state = result["state"] as? String, let nonce = result["nonce"] as? String, let scopes = result["scopes"] as? [String] else { return }
        let panel = AppleSignIn(window: window); appleSignIn = panel
        do {
            let credential = try await panel.authorize(state: state, nonce: nonce, scopes: scopes)
            guard credential.state == state, let data = credential.authorizationCode, let code = String(data: data, encoding: .utf8), !code.isEmpty else { throw ClientError.invalid }
            var input: [String: Any] = ["source_id": sourceId, "state": state, "authorization_code": code]
            if scopes.contains("name"), let name = credential.fullName { input["display_name"] = PersonNameComponentsFormatter().string(from: name) }
            await submit(action: "apple.exchange", input: input)
            guard failure == nil, let ticket = transaction?.result["ticket"] as? String else { return }
            nativeAppleTicket = ticket; nativeAppleSource = sourceId
            await signInWithApple(sourceId: sourceId, window: window, captchaProof: captchaProof)
        } catch { report(AntAuthFailure(code: "user_cancelled", message: "Apple登录已取消或未完成。")) }
        appleSignIn = nil
    }

    public func signInWithWechat(sourceId: String) async {
        guard wechatAvailable, nativeWechatPair == nil else { status = "请先完成或取消当前微信授权，并核对公开微信配置。"; return }
        let verifier = UUID().uuidString.replacingOccurrences(of: "-", with: "") + UUID().uuidString.replacingOccurrences(of: "-", with: "")
        wechatVerifier = verifier
        await submit(action: "wechat.start", input: ["source_id": sourceId, "code_challenge": Data(SHA256.hash(data: Data(verifier.utf8))).base64URL])
        guard failure == nil, let result = transaction?.result, let id = result["id"] as? String, let raw = result["native_url"] as? String, let url = URL(string: raw) else { return }
        nativeWechatPair = id; busy = true; receiveWechatPair(url); busy = false
        status = "请在微信完成授权后返回本应用。"
    }
    func nativeWechatResponse(kind: String, value: String, state: String) async {
        guard let pair = nativeWechatPair, let verifier = wechatVerifier, let pending = wechatPending else { return }
        if kind == "cancel" { await submit(action: "wechat.cancel", input: ["pair_id": pair]); nativeWechatPair = nil; return }
        if kind == "mobile", pending.provider == "wechat_mobile", pending.scene == state, !value.isEmpty {
            await submit(action: "wechat.exchange", input: ["scene": pending.scene, "login_code": value, "native_verifier": verifier, "native_state": state])
        } else if kind == "mini", pending.provider == "wechat_mini_launch", let data = value.data(using: .utf8), let returned = try? JSONDecoder().decode(WechatMiniReturn.self, from: data), returned.wechatScene == pending.scene {
            await submit(action: "wechat.native.return", input: ["scene": pending.scene, "verifier": verifier])
        } else { return }
        guard failure == nil else { return }
        await submit(action: "wechat.status", input: ["pair_id": pair])
        nativeWechatConfirmation = transaction?.result["confirmation"] as? String
        status = "微信授权已完成，请确认继续登录。"
    }
    public func confirmWechat(captchaProof: [String: String] = [:]) async {
        guard let pair = nativeWechatPair, let confirmation = nativeWechatConfirmation else { return }
        var input: [String: Any] = ["pair_id": pair, "confirmation": confirmation]
        for (key,value) in captchaProof { input[key] = value }
        await submit(action: "wechat.confirm", input: input)
        if failure == nil { nativeWechatPair = nil; nativeWechatConfirmation = nil; wechatVerifier = nil; wechatPending = nil }
    }
}

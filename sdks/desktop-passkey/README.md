# Desktop Passkey bridge 0.1.0

Electron NAPI 与 Tauri 共用的系统 Passkey 实现。Windows 调用 Win32 WebAuthn；macOS 调用 AuthenticationServices，并把窗口展示与回调切到系统主线程。Linux 返回 `browser_passkey_required`，交由认证核心完成系统浏览器的一次性接续。

Windows API 最低为 Windows 10 1903。macOS 采用 13+，须真实签名、Associated Domains provisioning profile 和 `webcredentials:RP_HOST`，RP 主机 AASA 须列入实际 `TEAM_ID.BUNDLE_ID`。私钥始终由系统管理；桥只返回标准 WebAuthn 凭据。服务器必须验证挑战、RP、origin、用户在场和用户验证。不可在不满足关联的开发构建中关闭服务器校验。

核心没有 UI 或网络依赖。仅可信主进程获取服务器挑战并传入窗口句柄；不得将底层接口和任意 RP ID 暴露给 WebView。使用 `cargo test --manifest-path sdks/desktop-passkey/Cargo.toml` 定向验证；系统提示与签名闭环需逐 OS 实际验证。

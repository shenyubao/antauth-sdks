# AntAuth SDKs & Examples (`v0.1.0`)

Official multi-platform authentication SDKs and runnable example applications for [AntAuth](https://auth.qianhome.cn/docs).

All five native/desktop SDKs share **Native Transaction Protocol v1** (`docs/native-protocol.md`) while keeping full standards-compliant system-browser OIDC Authorization Code + S256 PKCE support.

## Platforms & Packages

| Platform | Package / Registry | Source | Example |
| --- | --- | --- | --- |
| Android | JitPack: `com.github.shenyubao.antauth-sdks:antauth:v0.1.0` | [`sdks/android`](sdks/android/README.md) | [`examples/android`](examples/android/README.md) |
| iOS | SwiftPM (`https://github.com/shenyubao/antauth-sdks.git`) / CocoaPods (`AntAuth`) | [`sdks/ios`](sdks/ios/README.md) | [`examples/ios`](examples/ios/README.md) |
| React Native | npm: `@antauth/react-native` | [`sdks/react-native`](sdks/react-native/README.md) | [`examples/react-native`](examples/react-native/README.md) |
| Electron | npm: `@antauth/electron`, `@antauth/react-ui`, `@antauth/desktop-passkey` | [`sdks/electron`](sdks/electron/README.md) | [`examples/electron`](examples/electron/README.md) |
| Tauri 2 | crates.io: `tauri-plugin-antauth`, `antauth-desktop-passkey`; npm: `@antauth/tauri`, `@antauth/react-ui` | [`sdks/tauri`](sdks/tauri/README.md) | [`examples/tauri`](examples/tauri/README.md) |
| Contracts | npm: `@antauth/contracts` | [`sdks/contracts`](sdks/contracts/README.md) | — |
| Web / SPA / CLI / WeChat Mini | Downloadable examples | — | [`examples/`](examples/) |

## Documentation

- Developer portal: https://auth.qianhome.cn/docs
- Native SDK guide: [`docs/quickstarts/native-sdk.md`](docs/quickstarts/native-sdk.md)
- Native protocol v1: [`docs/native-protocol.md`](docs/native-protocol.md)

## License

MIT License (see [`LICENSE`](LICENSE)). Bundled `AntAuthAppAuth` preserves Apache-2.0 (`sdks/ios/Vendor/AppAuth/LICENSE`).

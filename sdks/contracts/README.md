# AntAuth SDK contracts 0.1.0

SDK 成品界面与宿主桥接的公开类型。`AuthState` 仅包含业务界面所需状态；授权码、PKCE verifier、transaction token 和 OAuth tokens 均由平台核心持有。服务器 wire contract 见 `docs/native-protocol.md`。所有动作按服务端 `allowed_actions` 门禁，修订冲突只重新读取状态，不自动重放提交。

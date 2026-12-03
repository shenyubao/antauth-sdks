# @antauth/react-ui 0.1.0

Electron 和 Tauri 共用的成品认证界面，`AuthPanel` 只依赖公开的 `AuthClient` 桥。控件直接从 AntAuth `src/ui` 导入；构建时编译同源组件与主题样式，包内不维护另一套基础控件。认证核心不依赖 React。

```tsx
import {AuthPanel} from '@antauth/react-ui';
import '@antauth/react-ui/style.css';
<AuthPanel client={window.antauth} title="你的应用" />
```

支持服务端步骤与字段描述、密码、短信/邮箱验证码、注册/恢复、MFA、密码更新、资料补充、协议与同意、Passkey、外部身份接续，以及会话恢复/刷新/撤销/退出。显示的入口以服务器 `allowed_actions` 为准。密码和验证码只保留输入表单内存，提交或切换步骤后清除。原始令牌不进入此包。

从本目录运行 `npm install && npm run build && npm pack`；构建需要同仓库的 `src/ui` 与 `sdks/contracts`，生成的 npm 包自包含 UI 与声明，可直接安装。UI 与核心包均从本地版本安装，不自动发布公共仓库。

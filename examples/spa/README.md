# AntAuth SPA 示例

在控制台创建独立单页应用，登记 `http://localhost:5187/callback` 并授予测试业务用户访问权限。使用压缩包附带的构建产物：

```sh
cd examples/spa
python3 serve.py
```

打开 http://localhost:5187，填写控制台显示的 Issuer 和 Client ID。从源码重建时，在此目录运行 `npm install` 和 `npm run build`。

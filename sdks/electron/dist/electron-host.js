// src/electron-host.ts
import { BrowserWindow, app, ipcMain, safeStorage, shell } from "electron";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { AntAuthClient } from "./index.js";
function createElectronClient(config, window, hasSingleInstanceLock) {
  return new AntAuthClient(config, {
    singleInstanceLock: hasSingleInstanceLock,
    dataDirectory: app.getPath("userData"),
    encryption: safeStorage,
    openExternal: async (value) => {
      await shell.openExternal(value);
    },
    ...process.platform !== "linux" ? { passkey: async (options, registration) => {
      const require2 = createRequire(import.meta.url);
      let bridge;
      try {
        bridge = require2("@antauth/desktop-passkey");
      } catch {
        throw new Error("native_passkey_unavailable");
      }
      const raw = await bridge[registration ? "create" : "get"](JSON.stringify(options), window.getNativeWindowHandle());
      return JSON.parse(raw);
    } } : {},
    cancelPasskey: () => {
      try {
        createRequire(import.meta.url)("@antauth/desktop-passkey").cancel();
      } catch {
      }
    },
    captcha: (value) => isolatedCaptcha(value, config.authorizationOrigin, window)
  });
}
function registerAuthIPC(client, window, trustedRendererUrl, channel = "antauth") {
  const trusted = new URL(trustedRendererUrl).href;
  const authorize = (event) => {
    if (event.sender !== window.webContents || event.senderFrame !== window.webContents.mainFrame || event.senderFrame.url !== trusted) throw new Error("untrusted_sender");
  };
  const methods = ["getState", "start", "act", "cancel", "restore", "refresh", "getUserInfo", "revokeSession", "signOut", "performPasskey", "performCaptcha", "request", "openAgreement"];
  for (const method of methods) ipcMain.handle(channel + ":" + method, async (event, ...args) => {
    authorize(event);
    if (JSON.stringify(args).length > 1e5) throw new Error("invalid_input");
    if (method === "act" && (typeof args[0] !== "string" || args[1] !== void 0 && (typeof args[1] !== "object" || !args[1] || Array.isArray(args[1])))) throw new Error("invalid_input");
    try {
      return await client[method].apply(client, args);
    } catch {
      throw new Error("\u8BA4\u8BC1\u64CD\u4F5C\u672A\u5B8C\u6210\u3002\u8BF7\u67E5\u770B\u5F53\u524D\u6B65\u9AA4\u7684\u63D0\u793A\u3002");
    }
  });
  const unsubscribe = client.subscribe((state) => {
    if (!window.isDestroyed() && window.webContents.mainFrame.url === trusted) window.webContents.send(channel + ":state", state);
  });
  return () => {
    unsubscribe();
    for (const method of methods) ipcMain.removeHandler(channel + ":" + method);
    client.dispose();
  };
}
function isolatedCaptcha(value, origin, parent) {
  const target = new URL(value);
  if (target.origin !== new URL(origin).origin || !target.hash) throw new Error("invalid_captcha_origin");
  return new Promise((resolve, reject) => {
    const id = randomUUID();
    const channel = "antauth:captcha:" + id;
    const popup = new BrowserWindow({ parent, modal: true, width: 430, height: 460, show: false, webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true, partition: "antauth-captcha-" + id, preload: fileURLToPath(new URL("./captcha-preload.cjs", import.meta.url)), additionalArguments: ["--antauth-captcha-channel=" + channel] } });
    let done = false;
    const finish = (result) => {
      if (done) return;
      done = true;
      clearTimeout(timeout);
      ipcMain.removeListener(channel, receive);
      if (!popup.isDestroyed()) popup.destroy();
      if (result) resolve(result);
      else reject(new Error("captcha_cancelled"));
    };
    const receive = (event, raw) => {
      if (event.sender !== popup.webContents || event.senderFrame !== popup.webContents.mainFrame) return;
      try {
        if (typeof raw !== "string" || raw.length > 12e3) return;
        const result = JSON.parse(raw);
        if (typeof result.challenge_id === "string" && typeof result.token === "string" && result.token.length <= 8192) finish(result);
      } catch {
      }
    };
    ipcMain.on(channel, receive);
    const timeout = setTimeout(() => finish(), 18e4);
    popup.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    const restrict = (event, value2) => {
      const url = new URL(value2);
      if (url.origin !== target.origin || url.pathname !== target.pathname) event.preventDefault();
    };
    popup.webContents.on("will-navigate", restrict);
    popup.webContents.on("will-redirect", restrict);
    popup.webContents.session.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
    popup.once("closed", () => finish());
    popup.once("ready-to-show", () => popup.show());
    void popup.loadURL(value).catch(() => finish());
  });
}
export {
  createElectronClient,
  registerAuthIPC
};

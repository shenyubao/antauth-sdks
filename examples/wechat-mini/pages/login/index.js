import { createAntAuthMiniClient, createWechatPairClient } from "../../client.js";
import { settings } from "../../config.js";

Page({
  data: { busy: false, ready: false, phone: false, error: "", title: "", confirmation: "", returning: false, recovery: [], enrollment: "", terms: [],
    notice: "", choice: false, canCreate: false, web: Boolean(settings.authorizeUrl) },
  async onLoad(options) {
    try {
      if (options.scene) {
        this.pair = await createWechatPairClient({ origin: settings.origin, scene: decodeURIComponent(options.scene) });
        const { application_name, confirmation, phone_required } = this.pair.info;
        this.setData({ title: application_name, confirmation, phone: phone_required, returning: options.fromApp === "1", appParameter: JSON.stringify({ wechatScene: options.scene }) });
      } else {
        this.client = createAntAuthMiniClient(settings);
        this.setData({ title: "微信小程序登录", phone: settings.phoneMatching });
      }
      this.setData({ ready: true });
    } catch (error) {
      this.setData({ error: error.message });
    }
  },
  authorizePhone(event) {
    const code = event.detail.code;
    if (code) return this.submit(code);
    this.setData({ error: "未获得微信手机号授权，请重试。" });
  },
  login() { return this.submit(); },
  async submit(phoneCode) {
    if (!this.data.ready || this.data.busy) return;
    this.setData({ busy: true, error: "" });
    try {
      if (this.pair) {
        await this.pair.approve(phoneCode);
        this.setData({ ready: false, notice: "已授权。请返回发起登录的设备。" });
      } else {
        await this.showContext(await this.client.login({ phoneCode }));
      }
    } catch (error) {
      this.setData({ error: error.message });
    } finally {
      this.setData({ busy: false });
    }
  },
  async showContext(context) {
    this.context = context;
    const choice = context.account_link_pending;
    const challenge = context.mfa_pending;
    const terms = context.needs_agreements
      ? context.branding.terms.filter((term) => term.positions.includes(context.agreement_position))
      : [];
    const profile = !challenge && !terms.length && context.needs_profile
      ? await this.client.request("/profile") : null;
    const fields = (profile?.fields || []).map((field) => ({
      ...field, value: profile.custom_data[field.key] == null ? "" : String(profile.custom_data[field.key]),
    }));
    this.setData({
      ready: !context.user && !choice && !challenge,
      choice: Boolean(choice), canCreate: Boolean(choice?.can_create),
      challenge, terms, accepted: [],
      profile, fields, name: profile?.name ?? "", description: profile?.description ?? "",
      notice: context.user && !terms.length && !profile ? "小程序会话已建立。" : "",
    });
  },
  async action(work) {
    if (this.data.busy) return;
    this.setData({ busy: true, error: "" });
    try {
      await work();
    } catch (error) {
      this.setData({ error: error.message });
    } finally {
      this.setData({ busy: false });
    }
  },
  beginMfa() {
    return this.action(async () => {
      const setup = await this.client.request("/mfa/enroll", "POST", {
        flow_id: this.context.flow_id, challenge_id: this.data.challenge.challenge_id,
      });
      this.setData({ enrollment: setup.secret });
    });
  },
  verifyMfa(event) {
    return this.action(async () => {
      const { code, method } = event.detail.value;
      const result = await this.client.request("/mfa/verify", "POST", {
        flow_id: this.context.flow_id, challenge_id: this.data.challenge.challenge_id, code, method,
      });
      this.setData({ enrollment: "", recovery: result.recovery_codes || [] });
      if (!result.recovery_codes?.length) await this.showContext(await this.client.refresh());
    });
  },
  closeRecovery() {
    return this.action(async () => {
      this.setData({ recovery: [] });
      await this.showContext(await this.client.refresh());
    });
  },
  setAccepted(event) { this.setData({ accepted: event.detail.value }); },
  acceptTerms() {
    return this.action(async () => {
      const context = this.context;
      await this.client.request("/agreements", "POST", {
        flow_id: context.flow_id, position: context.agreement_position,
        terms_revision: context.branding.terms_revision, accepted_terms: this.data.accepted,
      });
      await this.showContext(await this.client.refresh());
    });
  },
  saveProfile(event) {
    return this.action(async () => {
      const values = event.detail.value;
      const profile = this.data.profile;
      await this.client.request("/profile", "PUT", {
        flow_id: this.context.flow_id, directory_version: profile.directory_version,
        ...(profile.builtin_profile.name?.editable ? { name: values.name } : {}),
        ...(profile.builtin_profile.description?.editable ? { description: values.description } : {}),
        custom_data: Object.fromEntries(this.data.fields.map((field) => [
          field.key, profileValue(values["custom_" + field.key], field.data_type),
        ])),
      });
      await this.showContext(await this.client.refresh());
    });
  },
  async choose(event) {
    this.setData({ busy: true, error: "" });
    try {
      await this.showContext(await this.client.chooseAccountLink(event.currentTarget.dataset.action));
    } catch (error) {
      this.setData({ error: error.message });
    } finally {
      this.setData({ busy: false });
    }
  },
  onUnload() { this.client?.clear(); },
  returnError() { this.setData({ error: "无法返回原 App，请在微信中重试。" }); },
  webLogin() { wx.navigateTo({ url: "/pages/web/index" }); },
});

function profileValue(value, kind) {
  if (!value) return null;
  if (kind === "number") {
    const number = Number(value);
    if (!Number.isFinite(number)) throw new Error("请输入有效数字。");
    return number;
  }
  if (kind === "boolean") {
    if (value !== "true" && value !== "false") throw new Error("布尔字段请输入 true 或 false。");
    return value === "true";
  }
  if (kind === "datetime") {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) throw new Error("请输入有效日期。");
    return date.toISOString();
  }
  return value;
}

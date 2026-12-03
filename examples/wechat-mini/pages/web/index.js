import { settings } from "../../config.js";

Page({
  data: { url: "" },
  onLoad() {
    if (settings.authorizeUrl.startsWith(settings.origin + "/oidc/")) {
      this.setData({ url: settings.authorizeUrl });
    }
  },
});

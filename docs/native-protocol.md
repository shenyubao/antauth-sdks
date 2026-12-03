# Native transaction protocol v1 (SDK 0.1.0)

Base: `/api/auth/native/v1/apps/{aid}/transactions`. Create accepts `client_id`, `redirect_uri`, `scope` (space-separated), `state`, `nonce`, `code_challenge`, `code_challenge_method: S256`, `prompt`, and optional `native_client_id`. The application must enable native authentication. A configured client identity is required for native Passkey.

Create returns `transaction_id`, `transaction_token` (create only), `expires_at`, `revision`, `step`. Subsequent `GET /{tid}` and `POST /{tid}/actions` use the transaction Bearer token. Action body: `{request_id: UUID, expected_revision: integer, action: string, input: object}`. Never log or expose the token to a renderer. SDKs serialize actions and replace the current revision with each successful response. A 409 requires refreshing the transaction; never retry a password, OTP, final consent or token exchange automatically.

`step` is `{type,id,revision,expires_at,allowed_actions:string[],data:object}`. `data.context` is the hosted authentication Context shape, excluding browser CSRF secrets; it supplies allowed methods, branding, agreements, profile and MFA requirements. `data.actions` describes fields for the currently allowed forms. `data.result` contains only the most recent action's safe public result (for example OTP receipt, MFA enrollment, Passkey options or handoff URL). Authentication UI must support `login`, `mfa`, `password_renewal`, `account_link`, `agreements`, `profile`, `consent`, `complete`, `cancelled`. Required steps cannot be skipped.

Actions (all inputs omit `flow_id`; server binds it):

| Action | Input |
| --- | --- |
| `password.login` | `identifier,password` |
| `register.email` | `name,username,email,password`, optional existing registration fields/terms |
| `email.request` | `email,purpose:verify\|reset` |
| `email.consume` | `purpose,token,password?` |
| `email.otp.request` / `email.otp.cancel` | `request_id:UUID,email` |
| `email.otp.verify` | `request_id:UUID,verification_code` |
| `sms.request` / `sms.cancel` | existing SmsAuthRequest (`request_id,phone,purpose,issued_at`) |
| `sms.login` | existing SmsLogin input |
| `sms.register` | existing SmsRegister input |
| `sms.password.reset` | existing SmsPasswordReset input |
| `mfa.enroll` | `challenge_id` |
| `mfa.verify` | `challenge_id,code,method:totp\|recovery` |
| `password.renew` | `new_password` (existing PasswordRenewalWrite) |
| `profile.update` | existing OwnProfileWrite |
| `profile.skip` | `directory_version` |
| `agreements.accept` | `position,terms_revision,accepted_terms,agreement_locale?` |
| `identity.choose` | `choice_id`, remaining existing account-choice input |
| `consent.approve` | `approve:boolean` |
| `passkey.login.options` | optional CAPTCHA proof fields |
| `passkey.login.verify` | `challenge_id,credential` (credential is standard WebAuthn JSON) |
| `passkey.register.options` | existing PasskeyRegister input |
| `passkey.register.verify` | `challenge_id,credential` |
| `apple.start` | `source_id`; returns Apple `state,nonce,scopes`, bound to this transaction by the server |
| `apple.exchange` | `source_id,state,authorization_code,display_name?`; returns one-time `ticket` |
| `apple.complete` | `source_id,ticket`; consumes the Apple proof and resumes required native steps |
| `wechat.start` | `source_id`, optional fresh S256 `code_challenge`; returns PairView including `native_url` for native providers |
| `wechat.status` / `wechat.cancel` | `pair_id` |
| `wechat.confirm` | `pair_id,confirmation` |
| `wechat.exchange` | `scene,login_code,phone_code?,native_verifier?,native_state?` |
| `wechat.native.return` | `scene,verifier` |
| `captcha.challenge` | `action:login\|register\|email` |
| `browser.start` | `purpose:provider\|passkey`, `provider_id?`, `code_challenge` (fresh handoff S256) |
| `browser.complete` | `handoff_id,receipt,verifier` |
| `cancel` | `{}` |

All actions accepting CAPTCHA retain `captcha_challenge_id,captcha_token`. `captcha.challenge` returns the existing public Turnstile challenge; use only an isolated WebView on the returned challenge page. Passwords, business tokens and the transaction Bearer token never enter that page. OTP request identifiers must be generated once and retained for cancellation/reconciliation.

`data.actions` is a map keyed by action: `{label,fields:[{name,label,type,required,options?,value?}]}`. `data.profile` supplies current editable fields and the actual `directory_version` on a profile step. `context.native_sources` lists available native Apple sources; standard sources remain in `context.social_sources`. `captcha.challenge` returns `data.result.challenge_url`. The challenge page sends `{challenge_id,token}` through Android/Electron/Tauri `window.AntAuthCaptcha.postMessage(JSON.stringify(proof))` or Apple `window.webkit.messageHandlers.antauthCaptcha.postMessage(proof)`; accept messages only from its exact main-frame origin.

Passkey options return `data.result: {challenge_id,options}`. Platform code receives the standard options and returns the standard credential JSON. Android uses Credential Manager; iOS/macOS use AuthenticationServices; Windows uses Win32 WebAuthn; Linux uses `browser.start`.

Browser start returns `data.result: {handoff_id,launch_url,expires_at}`. Open `launch_url` in the system browser; its ticket is in the fragment. Completion returns `handoff_id,state,receipt` in the registered callback fragment. Validate the initiating state and exchange the receipt with the original transaction Bearer plus handoff verifier. Desktop loopback serves a minimal callback page that clears and POSTs the fragment to its own listener; fragments are not sent to HTTP servers. Polling cannot retrieve the proof.

For a parent's pending MFA or password renewal, browser Passkey proves only the bound additional factor. The child Context may have `user:null` and `native_handoff.proof_ready:true`; show a verification-complete return action, not a signed-in state. No business session or authorization code is issued in that child. Receipt exchange rechecks the parent's user, primary proof, MFA version and expiry; renewal still requires the native password update, and application authorization still requires the parent's explicit consent. Disabling standalone Passkey login does not disable a valid primary-bound factor.

When `context.home_realm_enabled` is true, an enterprise sign-in button may call `browser.start` with `{purpose:"provider",code_challenge}` and omit `provider_id`. The system-browser child flow performs the existing email-domain discovery, including hidden enterprise providers. Native clients must not enumerate hidden sources or reproduce domain matching. The server requires an actual HRD-marked external proof before issuing the receipt and rejects changed rules; without enabled HRD, omitting `provider_id` is rejected.

Successful final consent returns `authorization_response:{code,state,iss,redirect_uri}` once. Verify state/issuer and exchange the code at the discovered token endpoint with the original verifier and exact actual redirect URI. GET never returns the authorization code again. Refresh, revoke and system-browser RP logout remain the existing OIDC endpoints; native transactions cover authentication UI, not the personal center.

Console configuration: GET/PUT `/api/console/v1/workspaces/{wid}/applications/{aid}/native-client-configuration`, `{enabled,revision,clients:[{id,platform,package_name?,sha256_cert_fingerprints?,team_id?,bundle_id?}]}`. Platforms: `android,ios,macos,windows,linux`. Android release certificate fingerprints are colon-separated SHA-256; Apple clients require Team ID and Bundle ID. Client IDs are public configuration identifiers, not app attestation.

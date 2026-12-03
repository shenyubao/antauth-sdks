import React, {useEffect, useState, useRef} from 'react';
import {Button, Text, View} from 'react-native';
import Native from './specs/NativeAntAuth';
export type AuthConfiguration = {issuer: string; clientId: string; authorizationOrigin?: string; redirectUri: string; nativeClientId?: string; appleSourceId?: string; wechatAppId?: string; wechatUniversalLink?: string; apis?: Record<string, string>; scope?: string};
export type AuthState = {status: string; authenticated: boolean; busy: boolean; user?: Record<string, unknown>; scope?: string; error?: {code: string; message: string}; transaction?: {transaction_id: string; revision: number; step: {type: string; id: string; revision: number; expires_at: string; allowed_actions: string[]; data: object}}};
const decode = (value: string): AuthState => JSON.parse(value) as AuthState;
/** Native state contains public steps only. Long-lived tokens never cross this bridge. */
export const AntAuth = {
  configure: (configuration: AuthConfiguration) => Native.configure(JSON.stringify(configuration)),
  present: () => Native.present(),
  signInWithBrowser: async () => decode(await Native.signInWithBrowser()),
  signInWithPasskey: async (register = false) => decode(await Native.signInWithPasskey(register)),
  start: async () => decode(await Native.start()),
  state: async () => decode(await Native.getState()),
  submit: async (action: string, input: Record<string, unknown> = {}) => decode(await Native.submit(action, JSON.stringify(input))),
  refreshTransaction: async () => decode(await Native.refreshTransaction()),
  userInfo: async () => decode(await Native.readProfile()).user,
  refreshSession: async () => decode(await Native.refreshSession()),
  revoke: () => Native.revoke(),
  startBrowserLogout: () => Native.startBrowserLogout(),
  cancel: () => Native.cancel(),
  request: async (apiName: string, path: string, options: {method?: string; headers?: Record<string, string>; body?: unknown} = {}): Promise<{status: number; data: unknown}> => JSON.parse(await Native.request(apiName, path, JSON.stringify(options))),
};
/** Opens the shared platform-native wizard, including native Passkey and isolated CAPTCHA. */
export function AuthView({configuration, onAuthenticated}: {configuration: AuthConfiguration; onAuthenticated?: (state: AuthState) => void}) {
  const [state, setState] = useState<AuthState>();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const delivered = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const callback = useRef(onAuthenticated);
  callback.current = onAuthenticated;
  const encoded = JSON.stringify(configuration);
  useEffect(() => {
    let active = true;
    setReady(false); setError(''); delivered.current = false;
    AntAuth.configure(JSON.parse(encoded) as AuthConfiguration).then(() => { if (active) setReady(true); }).catch(() => { if (active) setError('应用配置无效，请检查公开接入配置。'); });
    return () => { active = false; };
  }, [encoded]);
  useEffect(() => {
    if (!ready) return;
    let active = true, pending = false;
    const poll = () => {
      if (pending) return;
      pending = true;
      AntAuth.state().then(value => {
        if (!active) return;
        setState(value);
        if (value.authenticated && !delivered.current) { delivered.current = true; callback.current?.(value); }
        else if (!value.authenticated) delivered.current = false;
      }).catch(() => { if (active) setError('暂时无法读取应用登录状态。'); }).finally(() => { pending = false; });
    };
    poll(); const timer = setInterval(poll, 1000);
    return () => { active = false; clearInterval(timer); };
  }, [ready]);
  return <View accessibilityLabel="AntAuth 身份认证"><Text>{error || state?.status || '准备登录'}</Text><Button title={state?.authenticated ? '查看应用登录' : '登录或注册'} disabled={!ready} onPress={() => { AntAuth.present().catch(() => { if (mounted.current) setError('无法打开原生认证界面，请回到应用前台重试。'); }); }} /></View>;
}

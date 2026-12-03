import React from 'react';
import Renderer, {act} from 'react-test-renderer';
import {AuthView} from '@antauth/react-native';
import Native from '../../../sdks/react-native/src/specs/NativeAntAuth';

jest.mock('../../../sdks/react-native/src/specs/NativeAntAuth', () => ({__esModule: true, default: {
  configure: jest.fn(() => Promise.resolve()),
  present: jest.fn(() => Promise.resolve()),
  getState: jest.fn(() => Promise.resolve(JSON.stringify({status: '登录成功', authenticated: true, busy: false}))),
}}));
const configuration = {issuer: 'https://identity.example.test/oidc/client', clientId: 'client', redirectUri: 'https://callback.example.test/mobile/ios/callback'};
let view: Renderer.ReactTestRenderer;
afterEach(async () => { if (view) await act(async () => { view.unmount(); }); jest.useRealTimers(); jest.clearAllMocks(); });
test('notifies authentication once across repeated native status polls and stops after unmount', async () => {
  jest.useFakeTimers(); const done = jest.fn();
  await act(async () => { view = Renderer.create(<AuthView configuration={configuration} onAuthenticated={done} />); });
  await act(async () => { jest.advanceTimersByTime(3000); });
  expect(done).toHaveBeenCalledTimes(1);
  await act(async () => { view.unmount(); });
  const count = (Native.getState as jest.Mock).mock.calls.length;
  await act(async () => { jest.advanceTimersByTime(2000); });
  expect(Native.getState).toHaveBeenCalledTimes(count);
});
test('configuration failures show a safe message without exposing native errors', async () => {
  (Native.configure as jest.Mock).mockRejectedValueOnce(new Error('private-response-secret'));
  await act(async () => { view = Renderer.create(<AuthView configuration={configuration} />); });
  const rendered = JSON.stringify(view.toJSON());
  expect(rendered).toContain('应用配置无效');
  expect(rendered).not.toContain('private-response-secret');
});

import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';
export interface Spec extends TurboModule {
  configure(configuration: string): Promise<void>;
  present(): Promise<void>;
  start(): Promise<string>;
  getState(): Promise<string>;
  submit(action: string, input: string): Promise<string>;
  refreshTransaction(): Promise<string>;
  readProfile(): Promise<string>;
  refreshSession(): Promise<string>;
  revoke(): Promise<void>;
  startBrowserLogout(): Promise<void>;
  signInWithBrowser(): Promise<string>;
  signInWithPasskey(registration: boolean): Promise<string>;
  request(apiName: string, path: string, options: string): Promise<string>;
  cancel(): Promise<void>;
}
export default TurboModuleRegistry.getEnforcing<Spec>('NativeAntAuth');

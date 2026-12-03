import type { AuthClient, AuthSession } from './contracts.js';
export type { AuthClient, AuthState, AuthSession } from './contracts.js';
export interface AuthPanelProps {client:AuthClient;title?:string;onAuthenticated?:(session:AuthSession)=>void}
export declare function AuthPanel(props:AuthPanelProps):import('react').ReactElement;

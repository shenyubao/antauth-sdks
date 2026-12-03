import { type SecureEncryption } from "./storage.js";
import type { AuthState, AuthClient, Json, PublicConfiguration, RevokeResult, ApiRequest, ApiResponse } from "./contracts.js";
export type * from "./contracts.js";
export { EncryptedSessionStore } from "./storage.js";
export { Loopback } from "./loopback.js";
export interface DesktopHost {
    /** Must reflect an acquired OS single-instance lock, not an in-memory flag. */
    singleInstanceLock: boolean;
    openExternal(url: string): Promise<void>;
    encryption: SecureEncryption;
    dataDirectory: string;
    passkey?: (options: Record<string, unknown>, registration: boolean) => Promise<Record<string, Json>>;
    cancelPasskey?: () => void;
    captcha?: (url: string) => Promise<{
        challenge_id: string;
        token: string;
    }>;
}
/** Main-process only. Never expose this instance or raw OAuth responses through contextBridge. */
export declare class AntAuthClient implements AuthClient {
    private config;
    private host;
    private state;
    private listeners;
    private queue;
    private server?;
    private saved?;
    private transaction?;
    private transactionToken;
    private verifier;
    private expectedState;
    private nonce;
    private redirect;
    private loopback?;
    private captchaProof;
    private captchaAction;
    private pendingSms;
    private smsRegistrationCaptcha;
    private readonly store;
    private readonly namespace;
    private disposed;
    private disposal;
    private readonly scope;
    constructor(config: PublicConfiguration, host: DesktopHost);
    getState(): Promise<AuthState>;
    subscribe(listener: (state: AuthState) => void): () => boolean;
    private publish;
    private run;
    private signal;
    private network;
    private metadata;
    private client;
    private transactionURL;
    private api;
    private accept;
    private exchange;
    private saveVerified;
    private publishSession;
    private clearTransaction;
    start(mode?: "native" | "browser"): Promise<AuthState>;
    private action;
    act(action: string, input?: Record<string, Json>): Promise<AuthState>;
    private handoff;
    performPasskey(): Promise<AuthState>;
    private captcha;
    performCaptcha(action?: "login" | "register" | "email"): Promise<AuthState>;
    cancel(): Promise<AuthState>;
    restore(): Promise<AuthState>;
    private refreshCurrent;
    refresh(): Promise<AuthState>;
    getUserInfo(): Promise<AuthState>;
    request(apiName: string, path: string, options?: ApiRequest): Promise<ApiResponse>;
    openAgreement(agreementId: string): Promise<void>;
    revokeSession(): Promise<RevokeResult>;
    signOut(): Promise<AuthState>;
    dispose(): void;
}

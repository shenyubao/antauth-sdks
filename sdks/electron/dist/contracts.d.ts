/** Public UI contract. Credentials and transaction bearer tokens never cross this boundary. */
export type Json = null | boolean | number | string | Json[] | {
    [key: string]: Json;
};
export interface AuthStep {
    type: string;
    id: string;
    revision: number;
    expires_at: string;
    allowed_actions: string[];
    data: Record<string, Json>;
}
export interface NativeTransaction {
    transaction_id: string;
    expires_at: string;
    revision: number;
    step: AuthStep;
}
export interface AuthSession {
    handle: string;
    sub: string;
    scope: string;
    user: Record<string, Json>;
    expiresAt: number;
}
export interface AuthError {
    code: string;
    message: string;
    retryAfter?: number;
}
export interface AuthState {
    status: "signed_out" | "authenticating" | "authenticated";
    busy: boolean;
    step?: AuthStep;
    session?: AuthSession;
    error?: AuthError;
}
export interface PublicConfiguration {
    issuer: string;
    clientId: string;
    authorizationOrigin: string;
    redirectUri: string;
    nativeClientId?: string;
    scope?: string;
    apis?: Record<string, string>;
}
export interface ApiRequest {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD";
    headers?: Record<string, string>;
    body?: Json;
}
export interface ApiResponse {
    status: number;
    data: Json;
}
export interface RevokeResult {
    serverRevoked: boolean;
}
export interface AuthClient {
    getState(): Promise<AuthState>;
    subscribe(listener: (state: AuthState) => void): () => void;
    start(mode?: "native" | "browser"): Promise<AuthState>;
    act(action: string, input?: Record<string, Json>): Promise<AuthState>;
    cancel(): Promise<AuthState>;
    restore(): Promise<AuthState>;
    refresh(): Promise<AuthState>;
    getUserInfo(): Promise<AuthState>;
    revokeSession(): Promise<RevokeResult>;
    signOut(): Promise<AuthState>;
    performPasskey?(): Promise<AuthState>;
    performCaptcha?(action?: "login" | "register" | "email"): Promise<AuthState>;
    request?(apiName: string, path: string, options?: ApiRequest): Promise<ApiResponse>;
    openAgreement?(agreementId: string): Promise<void>;
}

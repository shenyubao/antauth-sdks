export interface BrowserResult {
    code?: string;
    error?: string;
    iss?: string;
    state: string;
    handoff_id?: string;
    receipt?: string;
}
/** Short-lived loopback only. Fragment receipts are posted by the callback page, never logged. */
export declare class Loopback {
    private server?;
    private finish?;
    private fail?;
    private timer?;
    private settled;
    private handoff;
    uri: string;
    listen(template: string, privateState: string, issuer: string, kind?: "oidc" | "handoff" | "logout"): Promise<this>;
    wait(timeout?: number, handoff?: string): Promise<BrowserResult>;
    close(): void;
}

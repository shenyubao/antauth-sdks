export interface SecureEncryption {
    isAsyncEncryptionAvailable(): Promise<boolean>;
    encryptStringAsync(value: string): Promise<Buffer>;
    decryptStringAsync(value: Buffer): Promise<{
        result: string;
        shouldReEncrypt: boolean;
    }>;
    getSelectedStorageBackend?(): string;
}
/** The host must acquire Electron's OS-backed single-instance lock before constructing this store. */
export declare class EncryptedSessionStore {
    private directory;
    private encryption;
    private file;
    constructor(directory: string, encryption: SecureEncryption, namespace: string);
    private ready;
    read<T>(): Promise<T | null>;
    write(value: unknown): Promise<void>;
    clear(): Promise<void>;
}

import { BrowserWindow } from "electron";
import { AntAuthClient } from "./index.js";
import type { PublicConfiguration } from "./contracts.js";
export declare function createElectronClient(config: PublicConfiguration, window: BrowserWindow, hasSingleInstanceLock: boolean): AntAuthClient;
export declare function registerAuthIPC(client: AntAuthClient, window: BrowserWindow, trustedRendererUrl: string, channel?: string): () => void;

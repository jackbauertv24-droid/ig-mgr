import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { IgCliConfig } from "./types";

const CONFIG_DIR = path.join(os.homedir(), ".ig-mgr");
const SESSION_FILE = path.join(CONFIG_DIR, "session.json");
const CONFIG_FILE = path.join(CONFIG_DIR, "config.json");

export function ensureConfigDir(): void {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

export function saveCookies(cookies: unknown[]): void {
  ensureConfigDir();
  fs.writeFileSync(SESSION_FILE, JSON.stringify(cookies, null, 2), "utf-8");
}

export function loadCookies(): unknown[] | null {
  if (!fs.existsSync(SESSION_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(SESSION_FILE, "utf-8"));
  } catch {
    return null;
  }
}

export function clearSession(): void {
  if (fs.existsSync(SESSION_FILE)) {
    fs.unlinkSync(SESSION_FILE);
  }
}

export function sessionExists(): boolean {
  return fs.existsSync(SESSION_FILE);
}

export const defaultConfig: IgCliConfig = {
  headed: false,
  pretty: false,
  delay: 2000,
};

export function loadConfig(): IgCliConfig {
  if (!fs.existsSync(CONFIG_FILE)) return { ...defaultConfig };
  try {
    const saved = JSON.parse(fs.readFileSync(CONFIG_FILE, "utf-8"));
    return { ...defaultConfig, ...saved };
  } catch {
    return { ...defaultConfig };
  }
}

export function saveConfig(config: Partial<IgCliConfig>): void {
  ensureConfigDir();
  const current = loadConfig();
  const merged = { ...current, ...config };
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(merged, null, 2), "utf-8");
}

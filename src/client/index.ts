import { chromium, Browser, BrowserContext, Page, Cookie } from "playwright";
import { IgCliConfig } from "../utils/types";
import { loadCookies, saveCookies, clearSession, sessionExists } from "../utils/config";

export class IgClient {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private config: IgCliConfig;

  constructor(config: IgCliConfig) {
    this.config = config;
  }

  async init(): Promise<void> {
    this.browser = await chromium.launch({
      headless: !this.config.headed,
    });

    this.context = await this.browser.newContext({
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
      viewport: { width: 1280, height: 800 },
    });

    if (sessionExists()) {
      const cookies = loadCookies();
      if (cookies && Array.isArray(cookies)) {
        await this.context.addCookies(cookies as Cookie[]);
      }
    }

    this.page = await this.context.newPage();
  }

  async close(): Promise<void> {
    if (this.page) await this.page.close();
    if (this.context) await this.context.close();
    if (this.browser) await this.browser.close();
    this.browser = null;
    this.context = null;
    this.page = null;
  }

  async saveSession(): Promise<void> {
    if (this.context) {
      const cookies = await this.context.cookies();
      saveCookies(cookies);
    }
  }

  getPage(): Page {
    if (!this.page) throw new Error("Client not initialized. Call init() first.");
    return this.page;
  }

  async delay(ms?: number): Promise<void> {
    const d = ms ?? this.config.delay;
    await new Promise((r) => setTimeout(r, d));
  }

  async randomDelay(min: number = 1000, max: number = 3000): Promise<void> {
    const ms = Math.floor(Math.random() * (max - min + 1)) + min;
    await this.delay(ms);
  }

  async isLoggedIn(): Promise<boolean> {
    const page = this.getPage();
    try {
      await page.goto("https://www.instagram.com/", { waitUntil: "networkidle" });
      await this.delay(1000);
      
      const loginButton = await page.$('a[href="/accounts/login/"]');
      if (loginButton) return false;
      
      const profileIcon = await page.$('svg[aria-label="Home"]');
      return !!profileIcon;
    } catch {
      return false;
    }
  }

  static async logout(): Promise<void> {
    clearSession();
  }
}

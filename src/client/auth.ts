import { Page } from "playwright";
import { IgClient } from "./index";

export async function login(
  client: IgClient,
  username: string,
  password: string
): Promise<{ success: boolean; message: string }> {
  const page = client.getPage();
  
  await page.goto("https://www.instagram.com/accounts/login/", {
    waitUntil: "networkidle",
  });

  await client.delay(2000);

  const usernameInput = await page.$('input[name="username"]');
  const passwordInput = await page.$('input[name="password"]');

  if (!usernameInput || !passwordInput) {
    return { success: false, message: "Login form not found" };
  }

  await usernameInput.fill(username);
  await client.randomDelay(500, 1500);
  await passwordInput.fill(password);
  await client.randomDelay(500, 1500);

  const submitBtn = await page.$('button[type="submit"]');
  if (submitBtn) {
    await submitBtn.click();
  }

  await client.delay(3000);

  const currentUrl = page.url();
  if (currentUrl.includes("/challenge") || currentUrl.includes("/two_factor")) {
    return {
      success: false,
      message: "Two-factor authentication or challenge required. Use session cookies instead.",
    };
  }

  if (currentUrl.includes("/login")) {
    const errorMsg = await page.$('[role="alert"]');
    const errorText = errorMsg ? await errorMsg.textContent() : "Login failed";
    return { success: false, message: errorText || "Login failed" };
  }

  await client.saveSession();
  return { success: true, message: "Logged in successfully" };
}

export async function loginWithCookies(
  client: IgClient,
  cookiesJson: string
): Promise<{ success: boolean; message: string }> {
  try {
    const cookies = JSON.parse(cookiesJson);
    if (client["context"]) {
      await client["context"].addCookies(cookies);
    }
    
    const loggedIn = await client.isLoggedIn();
    if (loggedIn) {
      await client.saveSession();
      return { success: true, message: "Session restored successfully" };
    }
    return { success: false, message: "Invalid or expired cookies" };
  } catch (e) {
    return { success: false, message: `Failed to parse cookies: ${e}` };
  }
}

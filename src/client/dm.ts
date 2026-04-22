import { Page } from "playwright";
import { IgClient } from "./index";
import { IgDmConversation, IgDmMessage } from "../utils/types";

export async function listConversations(
  client: IgClient,
  limit: number = 10
): Promise<IgDmConversation[]> {
  const page = client.getPage();

  await page.goto("https://www.instagram.com/direct/inbox/", {
    waitUntil: "networkidle",
  });
  await client.delay(3000);

  const conversations: IgDmConversation[] = [];

  const items = await page.$$('[role="listbox"] [role="option"], [role="row"]');
  for (const item of items.slice(0, limit)) {
    const nameEl = await item.$("span");
    const username = (await nameEl?.textContent())?.trim() || "";

    const msgEl = await item.$('[class*="message"]');
    const lastMessage = (await msgEl?.textContent())?.trim() || "";

    conversations.push({
      username,
      lastMessage,
      timestamp: new Date().toISOString(),
    });
  }

  return conversations;
}

export async function readMessages(
  client: IgClient,
  username: string,
  limit: number = 20
): Promise<IgDmMessage[]> {
  const page = client.getPage();

  await page.goto(`https://www.instagram.com/direct/t/${username}/`, {
    waitUntil: "networkidle",
  });
  await client.delay(3000);

  const messages: IgDmMessage[] = [];

  const msgEls = await page.$$('[role="listbox"] [role="listitem"]');
  for (const el of msgEls.slice(-limit)) {
    const textEl = await el.$("span, div");
    const text = (await textEl?.textContent())?.trim() || "";

    const isOwn = await el.evaluate((node) => {
      return node.closest('[style*="flex-end"]') !== null;
    });

    messages.push({
      id: `msg-${Date.now()}-${Math.random()}`,
      sender: isOwn ? "self" : username,
      text,
      timestamp: new Date().toISOString(),
    });
  }

  return messages;
}

export async function sendMessage(
  client: IgClient,
  username: string,
  text: string
): Promise<{ success: boolean; message: string }> {
  const page = client.getPage();

  await page.goto(`https://www.instagram.com/direct/t/${username}/`, {
    waitUntil: "networkidle",
  });
  await client.delay(3000);

  const textarea = await page.$("textarea");
  if (!textarea) {
    return { success: false, message: "Message input not found" };
  }

  await textarea.click();
  await client.randomDelay(300, 800);
  await textarea.fill(text);
  await client.randomDelay(500, 1500);

  await page.keyboard.press("Enter");
  await client.delay(2000);

  return { success: true, message: "Message sent" };
}

import { Page } from "playwright";
import { IgClient } from "./index";
import { IgPost, IgComment } from "../utils/types";

export async function getPost(
  client: IgClient,
  url: string
): Promise<IgPost | null> {
  const page = client.getPage();

  if (!url.startsWith("http")) {
    url = `https://www.instagram.com${url.startsWith("/") ? "" : "/"}${url}`;
  }

  await page.goto(url, { waitUntil: "networkidle" });
  await client.delay(2000);

  const article = await page.$("article");
  if (!article) return null;

  const postId = url.match(/\/p\/([^/]+)/)?.[1] || "";

  const usernameEl = await article.$('a[href^="/"][role="link"]');
  const href = await usernameEl?.getAttribute("href");
  const username = href?.replace("/", "") || "";

  const imgEl = await article.$("img");
  const mediaUrl = (await imgEl?.getAttribute("src")) || "";

  const captionEl = await article.$("h1");
  const caption = (await captionEl?.textContent()) || null;

  const timeEl = await article.$("time");
  const timestamp = (await timeEl?.getAttribute("datetime")) || new Date().toISOString();

  const buttons = await article.$$('button[type="button"]');
  let likeCount = 0;
  for (const btn of buttons) {
    const label = (await btn.getAttribute("aria-label")) || "";
    const match = label.match(/([\d,]+)/);
    if (label.toLowerCase().includes("like") && match) {
      likeCount = parseInt(match[1].replace(",", "")) || 0;
    }
  }

  return {
    id: postId,
    username,
    caption,
    mediaUrl,
    mediaType: "image",
    likeCount,
    commentCount: 0,
    timestamp,
    url,
  };
}

export async function getComments(
  client: IgClient,
  url: string,
  limit: number = 20
): Promise<IgComment[]> {
  const page = client.getPage();

  if (!url.startsWith("http")) {
    url = `https://www.instagram.com${url.startsWith("/") ? "" : "/"}${url}`;
  }

  await page.goto(url, { waitUntil: "networkidle" });
  await client.delay(2000);

  const comments: IgComment[] = [];

  const commentEls = await page.$$('[role="listitem"]');
  for (const el of commentEls.slice(0, limit)) {
    const usernameEl = await el.$('a[href^="/"]');
    const username = (await usernameEl?.getAttribute("href"))?.replace("/", "") || "";

    const textEl = await el.$("span");
    const text = (await textEl?.textContent()) || "";

    comments.push({
      id: `${username}-${Date.now()}`,
      username,
      text: text.trim(),
      likeCount: 0,
      timestamp: new Date().toISOString(),
    });
  }

  return comments;
}

export async function likePost(
  client: IgClient,
  url: string
): Promise<{ success: boolean; message: string }> {
  const page = client.getPage();

  if (!url.startsWith("http")) {
    url = `https://www.instagram.com${url.startsWith("/") ? "" : "/"}${url}`;
  }

  await page.goto(url, { waitUntil: "networkidle" });
  await client.delay(2000);

  const likeBtn = await page.$('svg[aria-label="Like"]');
  if (!likeBtn) {
    return { success: false, message: "Like button not found or already liked" };
  }

  const btn = await likeBtn.evaluateHandle((el) => el.closest("button"));
  if (btn) {
    await (btn as any).click();
    await client.randomDelay();
    return { success: true, message: "Post liked" };
  }

  return { success: false, message: "Could not find like button" };
}

export async function unlikePost(
  client: IgClient,
  url: string
): Promise<{ success: boolean; message: string }> {
  const page = client.getPage();

  if (!url.startsWith("http")) {
    url = `https://www.instagram.com${url.startsWith("/") ? "" : "/"}${url}`;
  }

  await page.goto(url, { waitUntil: "networkidle" });
  await client.delay(2000);

  const unlikeBtn = await page.$('svg[aria-label="Unlike"]');
  if (!unlikeBtn) {
    return { success: false, message: "Unlike button not found or not liked" };
  }

  const btn = await unlikeBtn.evaluateHandle((el) => el.closest("button"));
  if (btn) {
    await (btn as any).click();
    await client.randomDelay();
    return { success: true, message: "Post unliked" };
  }

  return { success: false, message: "Could not find unlike button" };
}

export async function commentPost(
  client: IgClient,
  url: string,
  text: string
): Promise<{ success: boolean; message: string }> {
  const page = client.getPage();

  if (!url.startsWith("http")) {
    url = `https://www.instagram.com${url.startsWith("/") ? "" : "/"}${url}`;
  }

  await page.goto(url, { waitUntil: "networkidle" });
  await client.delay(2000);

  const textarea = await page.$("textarea");
  if (!textarea) {
    return { success: false, message: "Comment field not found" };
  }

  await textarea.click();
  await client.randomDelay(300, 800);
  await textarea.fill(text);
  await client.randomDelay(500, 1500);

  const postBtn = await page.$('button[type="submit"]');
  if (postBtn) {
    await postBtn.click();
    await client.delay(2000);
    return { success: true, message: "Comment posted" };
  }

  return { success: false, message: "Post button not found" };
}

export async function createPost(
  client: IgClient,
  mediaPath: string,
  caption?: string
): Promise<{ success: boolean; message: string }> {
  const page = client.getPage();

  await page.goto("https://www.instagram.com/", { waitUntil: "networkidle" });
  await client.delay(2000);

  const createBtn = await page.$('svg[aria-label="New post"]');
  if (!createBtn) {
    return { success: false, message: "Create post button not found" };
  }

  const btn = await createBtn.evaluateHandle((el) => el.closest("button"));
  if (btn) {
    await (btn as any).click();
    await client.delay(2000);
  }

  const fileInput = await page.$('input[type="file"]');
  if (!fileInput) {
    return { success: false, message: "File input not found" };
  }

  await fileInput.setInputFiles(mediaPath);
  await client.delay(3000);

  const nextBtn = await page.$('button:has-text("Next")') || await page.$('div[role="button"]:has-text("Next")');
  if (nextBtn) {
    await nextBtn.click();
    await client.delay(2000);
  }

  if (caption) {
    const captionArea = await page.$("textarea");
    if (captionArea) {
      await captionArea.fill(caption);
      await client.randomDelay(500, 1500);
    }
  }

  const shareBtn = await page.$('button:has-text("Share")') || await page.$('div[role="button"]:has-text("Share")');
  if (shareBtn) {
    await shareBtn.click();
    await client.delay(3000);
    return { success: true, message: "Post created successfully" };
  }

  return { success: false, message: "Share button not found" };
}

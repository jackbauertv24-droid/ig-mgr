import { Page } from "playwright";
import { IgClient } from "./index";
import { IgPost, IgFeedOptions } from "../utils/types";

export async function getFeed(
  client: IgClient,
  options: IgFeedOptions = {}
): Promise<IgPost[]> {
  const page = client.getPage();
  const limit = options.limit || 10;

  await page.goto("https://www.instagram.com/", { waitUntil: "networkidle" });
  await client.delay(2000);

  const posts: IgPost[] = [];

  while (posts.length < limit) {
    const articles = await page.$$("article");
    
    for (const article of articles.slice(posts.length)) {
      if (posts.length >= limit) break;
      
      const post = await extractPostData(article, page);
      if (post) posts.push(post);
    }

    if (posts.length < limit) {
      await page.evaluate(() => { self.scrollBy(0, self.innerHeight); });
      await client.randomDelay();
    }
  }

  return posts.slice(0, limit);
}

export async function getExplore(
  client: IgClient,
  options: IgFeedOptions = {}
): Promise<IgPost[]> {
  const page = client.getPage();
  const limit = options.limit || 10;

  await page.goto("https://www.instagram.com/explore/", { waitUntil: "networkidle" });
  await client.delay(2000);

  const posts: IgPost[] = [];

  while (posts.length < limit) {
    const items = await page.$$('[role="link"]');
    
    for (const item of items.slice(posts.length)) {
      if (posts.length >= limit) break;
      
      const href = await item.getAttribute("href");
      if (href && href.startsWith("/p/")) {
        const post = await extractExplorePost(item, page);
        if (post) posts.push(post);
      }
    }

    if (posts.length < limit) {
      await page.evaluate(() => { self.scrollBy(0, self.innerHeight); });
      await client.randomDelay();
    }
  }

  return posts.slice(0, limit);
}

async function extractPostData(article: any, page: Page): Promise<IgPost | null> {
  try {
    const linkEl = await article.$('a[href*="/p/"]');
    if (!linkEl) return null;

    const href = await linkEl.getAttribute("href");
    const postId = href?.match(/\/p\/([^/]+)/)?.[1] || "";
    const url = `https://www.instagram.com${href}`;

    const usernameEl = await article.$('a[href^="/"][role="link"]');
    const username = await usernameEl?.getAttribute("href")?.then((h: string | null) => h?.replace("/", "") || "") || "";

    const imgEl = await article.$("img");
    const mediaUrl = await imgEl?.getAttribute("src") || "";

    const captionEl = await article.$("h1");
    const caption = await captionEl?.textContent() || null;

    const likeBtn = await article.$('button[type="button"]');
    const ariaLabel = await likeBtn?.getAttribute("aria-label") || "";
    const likeMatch = ariaLabel.match(/(\d+)/);
    const likeCount = likeMatch ? parseInt(likeMatch[1]) : 0;

    return {
      id: postId,
      username,
      caption,
      mediaUrl,
      mediaType: "image",
      likeCount,
      commentCount: 0,
      timestamp: new Date().toISOString(),
      url,
    };
  } catch {
    return null;
  }
}

async function extractExplorePost(item: any, page: Page): Promise<IgPost | null> {
  try {
    const href = await item.getAttribute("href");
    if (!href) return null;

    const postId = href.match(/\/p\/([^/]+)/)?.[1] || "";
    const url = `https://www.instagram.com${href}`;

    const imgEl = await item.$("img");
    const mediaUrl = await imgEl?.getAttribute("src") || "";

    return {
      id: postId,
      username: "",
      caption: null,
      mediaUrl,
      mediaType: "image",
      likeCount: 0,
      commentCount: 0,
      timestamp: new Date().toISOString(),
      url,
    };
  } catch {
    return null;
  }
}
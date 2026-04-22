import { Page } from "playwright";
import { IgClient } from "./index";
import { IgUser, IgPost, IgComment, IgFeedOptions } from "../utils/types";

export async function getUser(
  client: IgClient,
  username: string
): Promise<IgUser | null> {
  const page = client.getPage();

  await page.goto(`https://www.instagram.com/${username}/`, {
    waitUntil: "networkidle",
  });
  await client.delay(2000);

  const notFound = await page.$('text="Sorry, this page isn\'t available."');
  if (notFound) return null;

  const headerSection = await page.$("header");
  if (!headerSection) return null;

  const imgEl = await headerSection.$("img");
  const profilePicUrl = (await imgEl?.getAttribute("src")) || "";
  const fullName = (await imgEl?.getAttribute("alt")) || "";

  const bioEl = await headerSection.$('[class*="bio"]');
  const bio = bioEl ? await bioEl.textContent() : null;

  const isPrivate = !!(await page.$('text="This account is private"'));
  const isVerified = !!(await headerSection.$('svg[aria-label="Verified"]'));

  const statsEl = await headerSection.$$("li");
  let postCount = 0;
  let followerCount = 0;
  let followingCount = 0;

  for (const stat of statsEl) {
    const text = (await stat.textContent()) || "";
    const num = parseCount(text);
    if (text.includes("post")) postCount = num;
    else if (text.includes("follower")) followerCount = num;
    else if (text.includes("following")) followingCount = num;
  }

  return {
    username,
    fullName: fullName.replace(/'s Instagram profile.*$/, "") || null,
    bio: bio?.trim() || null,
    followerCount,
    followingCount,
    postCount,
    isPrivate,
    isVerified,
    profilePicUrl,
  };
}

export async function getUserPosts(
  client: IgClient,
  username: string,
  options: IgFeedOptions = {}
): Promise<IgPost[]> {
  const page = client.getPage();
  const limit = options.limit || 10;

  await page.goto(`https://www.instagram.com/${username}/`, {
    waitUntil: "networkidle",
  });
  await client.delay(2000);

  const posts: IgPost[] = [];

  while (posts.length < limit) {
    const links = await page.$$(`a[href^="/${username}/p/"]`);

    for (const link of links.slice(posts.length)) {
      if (posts.length >= limit) break;

      const href = (await link.getAttribute("href")) || "";
      const postId = href.match(/\/p\/([^/]+)/)?.[1] || "";
      const url = `https://www.instagram.com${href}`;

      const imgEl = await link.$("img");
      const mediaUrl = (await imgEl?.getAttribute("src")) || "";

      posts.push({
        id: postId,
        username,
        caption: null,
        mediaUrl,
        mediaType: "image",
        likeCount: 0,
        commentCount: 0,
        timestamp: new Date().toISOString(),
        url,
      });
    }

    if (posts.length < limit) {
      await page.evaluate(() => { self.scrollBy(0, self.innerHeight); });
      await client.randomDelay();
    }
  }

  return posts.slice(0, limit);
}

function parseCount(text: string): number {
  const match = text.match(/([\d,.\skmKM]+)/);
  if (!match) return 0;
  let numStr = match[1].replace(/,/g, "").replace(/\s/g, "");
  if (numStr.toLowerCase().endsWith("k")) {
    return Math.floor(parseFloat(numStr) * 1000);
  }
  if (numStr.toLowerCase().endsWith("m")) {
    return Math.floor(parseFloat(numStr) * 1000000);
  }
  return parseInt(numStr) || 0;
}

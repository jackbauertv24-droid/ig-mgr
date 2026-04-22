import { Page } from "playwright";
import { IgClient } from "./index";
import { IgSearchResult } from "../utils/types";

export async function search(
  client: IgClient,
  query: string,
  type: "user" | "hashtag" = "user"
): Promise<IgSearchResult[]> {
  const page = client.getPage();

  if (type === "hashtag") {
    await page.goto(`https://www.instagram.com/tags/${query.replace("#", "")}/`, {
      waitUntil: "networkidle",
    });
    await client.delay(2000);

    return [
      {
        type: "hashtag",
        hashtag: query.replace("#", ""),
        postCount: 0,
      },
    ];
  }

  await page.goto(`https://www.instagram.com/${query}/`, {
    waitUntil: "networkidle",
  });
  await client.delay(2000);

  const exists = !(await page.$('text="Sorry, this page isn\'t available."'));
  if (exists) {
    return [
      {
        type: "user",
        username: query,
      },
    ];
  }

  return [];
}

export async function followUser(
  client: IgClient,
  username: string
): Promise<{ success: boolean; message: string }> {
  const page = client.getPage();

  await page.goto(`https://www.instagram.com/${username}/`, {
    waitUntil: "networkidle",
  });
  await client.delay(2000);

  const followBtn = await page.$('button:has-text("Follow")');
  if (!followBtn) {
    const followingBtn = await page.$('button:has-text("Following")');
    if (followingBtn) {
      return { success: false, message: "Already following this user" };
    }
    return { success: false, message: "Follow button not found" };
  }

  await followBtn.click();
  await client.randomDelay();

  return { success: true, message: `Now following ${username}` };
}

export async function unfollowUser(
  client: IgClient,
  username: string
): Promise<{ success: boolean; message: string }> {
  const page = client.getPage();

  await page.goto(`https://www.instagram.com/${username}/`, {
    waitUntil: "networkidle",
  });
  await client.delay(2000);

  const followingBtn = await page.$('button:has-text("Following")');
  if (!followingBtn) {
    return { success: false, message: "Not following this user" };
  }

  await followingBtn.click();
  await client.delay(1000);

  const confirmBtn = await page.$('button:has-text("Unfollow")');
  if (confirmBtn) {
    await confirmBtn.click();
  }

  await client.randomDelay();
  return { success: true, message: `Unfollowed ${username}` };
}

export async function getFollowers(
  client: IgClient,
  username: string,
  limit: number = 20
): Promise<string[]> {
  const page = client.getPage();

  await page.goto(`https://www.instagram.com/${username}/`, {
    waitUntil: "networkidle",
  });
  await client.delay(2000);

  const followersLink = await page.$('a[href$="/followers/"]');
  if (!followersLink) return [];

  await followersLink.click();
  await client.delay(2000);

  const followers: string[] = [];
  const dialog = await page.$('[role="dialog"]');
  if (!dialog) return [];

  while (followers.length < limit) {
    const items = await dialog.$$('[role="dialog"] a[href^="/"]');
    for (const item of items.slice(followers.length)) {
      if (followers.length >= limit) break;
      const href = (await item.getAttribute("href")) || "";
      const name = href.replace("/", "");
      if (name && !followers.includes(name)) {
        followers.push(name);
      }
    }

    if (followers.length < limit) {
      const scrollable = await dialog.$('[style*="overflow"]');
      if (scrollable) {
        await scrollable.evaluate((el) => el.scrollBy(0, el.scrollHeight));
      } else {
        await dialog.evaluate((el) => el.scrollBy(0, el.scrollHeight));
      }
      await client.randomDelay();
    }
  }

  return followers.slice(0, limit);
}

export async function getFollowing(
  client: IgClient,
  username: string,
  limit: number = 20
): Promise<string[]> {
  const page = client.getPage();

  await page.goto(`https://www.instagram.com/${username}/`, {
    waitUntil: "networkidle",
  });
  await client.delay(2000);

  const followingLink = await page.$('a[href$="/following/"]');
  if (!followingLink) return [];

  await followingLink.click();
  await client.delay(2000);

  const following: string[] = [];
  const dialog = await page.$('[role="dialog"]');
  if (!dialog) return [];

  while (following.length < limit) {
    const items = await dialog.$$('[role="dialog"] a[href^="/"]');
    for (const item of items.slice(following.length)) {
      if (following.length >= limit) break;
      const href = (await item.getAttribute("href")) || "";
      const name = href.replace("/", "");
      if (name && !following.includes(name)) {
        following.push(name);
      }
    }

    if (following.length < limit) {
      const scrollable = await dialog.$('[style*="overflow"]');
      if (scrollable) {
        await scrollable.evaluate((el) => el.scrollBy(0, el.scrollHeight));
      } else {
        await dialog.evaluate((el) => el.scrollBy(0, el.scrollHeight));
      }
      await client.randomDelay();
    }
  }

  return following.slice(0, limit);
}

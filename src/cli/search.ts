import { Command } from "commander";
import { IgClient } from "../client";
import { search, followUser, unfollowUser, getFollowers, getFollowing } from "../client/search";
import { output, outputError } from "../utils/output";
import { loadConfig } from "../utils/config";

export function createSearchCommand(): Command {
  const cmd = new Command("search");

  cmd
    .argument("<query>", "Search query")
    .description("Search for users or hashtags")
    .option("-t, --type <type>", "Search type: user or hashtag", "user")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (query, options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const results = await search(client, query, options.type);
        output(results, options.pretty);
      } finally {
        await client.close();
      }
    });

  return cmd;
}

export function createFollowCommand(): Command {
  const cmd = new Command("follow");

  cmd
    .argument("<username>", "Instagram username")
    .description("Follow a user")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (username, options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const loggedIn = await client.isLoggedIn();
        if (!loggedIn) {
          outputError("Not logged in");
          return;
        }

        const result = await followUser(client, username);
        output(result, options.pretty);
      } finally {
        await client.close();
      }
    });

  return cmd;
}

export function createUnfollowCommand(): Command {
  const cmd = new Command("unfollow");

  cmd
    .argument("<username>", "Instagram username")
    .description("Unfollow a user")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (username, options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const loggedIn = await client.isLoggedIn();
        if (!loggedIn) {
          outputError("Not logged in");
          return;
        }

        const result = await unfollowUser(client, username);
        output(result, options.pretty);
      } finally {
        await client.close();
      }
    });

  return cmd;
}

export function createFollowersCommand(): Command {
  const cmd = new Command("followers");

  cmd
    .argument("[username]", "Instagram username (defaults to current user)")
    .description("List followers")
    .option("-l, --limit <number>", "Number of followers", "20")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (username, options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const loggedIn = await client.isLoggedIn();
        if (!loggedIn) {
          outputError("Not logged in");
          return;
        }

        const target = username || "self";
        const followers = await getFollowers(client, target, parseInt(options.limit));
        output(followers.map((u) => ({ username: u })), options.pretty);
      } finally {
        await client.close();
      }
    });

  return cmd;
}

export function createFollowingCommand(): Command {
  const cmd = new Command("following");

  cmd
    .argument("[username]", "Instagram username (defaults to current user)")
    .description("List following")
    .option("-l, --limit <number>", "Number of following", "20")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (username, options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const loggedIn = await client.isLoggedIn();
        if (!loggedIn) {
          outputError("Not logged in");
          return;
        }

        const target = username || "self";
        const following = await getFollowing(client, target, parseInt(options.limit));
        output(following.map((u) => ({ username: u })), options.pretty);
      } finally {
        await client.close();
      }
    });

  return cmd;
}

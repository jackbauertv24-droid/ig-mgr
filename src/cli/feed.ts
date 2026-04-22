import { Command } from "commander";
import { IgClient } from "../client";
import { getFeed, getExplore } from "../client/feed";
import { output, outputError } from "../utils/output";
import { loadConfig } from "../utils/config";

export function createFeedCommand(): Command {
  const cmd = new Command("feed");

  cmd
    .description("Get home feed posts")
    .option("-l, --limit <number>", "Number of posts", "10")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const loggedIn = await client.isLoggedIn();
        if (!loggedIn) {
          outputError("Not logged in. Run 'ig-mgr auth login' first.");
          return;
        }

        const posts = await getFeed(client, { limit: parseInt(options.limit) });
        output(posts, options.pretty);
      } finally {
        await client.close();
      }
    });

  return cmd;
}

export function createExploreCommand(): Command {
  const cmd = new Command("explore");

  cmd
    .description("Get explore page posts")
    .option("-l, --limit <number>", "Number of posts", "10")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const loggedIn = await client.isLoggedIn();
        if (!loggedIn) {
          outputError("Not logged in. Run 'ig-mgr auth login' first.");
          return;
        }

        const posts = await getExplore(client, { limit: parseInt(options.limit) });
        output(posts, options.pretty);
      } finally {
        await client.close();
      }
    });

  return cmd;
}

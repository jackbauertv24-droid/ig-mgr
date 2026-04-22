import { Command } from "commander";
import { IgClient } from "../client";
import { getUser, getUserPosts } from "../client/user";
import { output, outputError } from "../utils/output";
import { loadConfig } from "../utils/config";

export function createUserCommand(): Command {
  const cmd = new Command("user");

  cmd
    .argument("<username>", "Instagram username")
    .description("Get user profile")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (username, options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const user = await getUser(client, username);
        if (!user) {
          outputError(`User @${username} not found`);
          return;
        }
        output(user, options.pretty);
      } finally {
        await client.close();
      }
    });

  cmd
    .command("posts")
    .argument("<username>", "Instagram username")
    .description("Get user's posts")
    .option("-l, --limit <number>", "Number of posts", "10")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (username, options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const posts = await getUserPosts(client, username, { limit: parseInt(options.limit) });
        output(posts, options.pretty);
      } finally {
        await client.close();
      }
    });

  return cmd;
}

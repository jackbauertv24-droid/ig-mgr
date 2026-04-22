import { Command } from "commander";
import { IgClient } from "../client";
import { getPost, getComments, likePost, unlikePost, commentPost, createPost } from "../client/post";
import { output, outputError } from "../utils/output";
import { loadConfig } from "../utils/config";
import * as fs from "fs";

export function createPostCommand(): Command {
  const cmd = new Command("post");

  cmd
    .command("show")
    .argument("<url>", "Post URL or shortcode")
    .description("Get post details")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (url, options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const post = await getPost(client, url);
        if (!post) {
          outputError("Post not found");
          return;
        }
        output(post, options.pretty);
      } finally {
        await client.close();
      }
    });

  cmd
    .command("comments")
    .argument("<url>", "Post URL or shortcode")
    .description("Get post comments")
    .option("-l, --limit <number>", "Number of comments", "20")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (url, options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const comments = await getComments(client, url, parseInt(options.limit));
        output(comments, options.pretty);
      } finally {
        await client.close();
      }
    });

  cmd
    .command("like")
    .argument("<url>", "Post URL or shortcode")
    .description("Like a post")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (url, options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const loggedIn = await client.isLoggedIn();
        if (!loggedIn) {
          outputError("Not logged in");
          return;
        }

        const result = await likePost(client, url);
        output(result, options.pretty);
      } finally {
        await client.close();
      }
    });

  cmd
    .command("unlike")
    .argument("<url>", "Post URL or shortcode")
    .description("Unlike a post")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (url, options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const loggedIn = await client.isLoggedIn();
        if (!loggedIn) {
          outputError("Not logged in");
          return;
        }

        const result = await unlikePost(client, url);
        output(result, options.pretty);
      } finally {
        await client.close();
      }
    });

  cmd
    .command("comment")
    .argument("<url>", "Post URL or shortcode")
    .description("Comment on a post")
    .requiredOption("-t, --text <text>", "Comment text")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (url, options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const loggedIn = await client.isLoggedIn();
        if (!loggedIn) {
          outputError("Not logged in");
          return;
        }

        const result = await commentPost(client, url, options.text);
        output(result, options.pretty);
      } finally {
        await client.close();
      }
    });

  cmd
    .command("create")
    .description("Create a new post")
    .requiredOption("-m, --media <path>", "Path to media file")
    .option("-c, --caption <text>", "Post caption")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (options) => {
      if (!fs.existsSync(options.media)) {
        outputError(`Media file not found: ${options.media}`);
        return;
      }

      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const loggedIn = await client.isLoggedIn();
        if (!loggedIn) {
          outputError("Not logged in");
          return;
        }

        const result = await createPost(client, options.media, options.caption);
        output(result, options.pretty);
      } finally {
        await client.close();
      }
    });

  return cmd;
}

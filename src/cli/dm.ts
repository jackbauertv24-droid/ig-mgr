import { Command } from "commander";
import { IgClient } from "../client";
import { listConversations, readMessages, sendMessage } from "../client/dm";
import { output, outputError } from "../utils/output";
import { loadConfig } from "../utils/config";

export function createDmCommand(): Command {
  const cmd = new Command("dm");

  cmd
    .command("list")
    .description("List DM conversations")
    .option("-l, --limit <number>", "Number of conversations", "10")
    .option("--headed", "Run in headed mode")
    .option("--pretty", "Pretty JSON output")
    .action(async (options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const loggedIn = await client.isLoggedIn();
        if (!loggedIn) {
          outputError("Not logged in");
          return;
        }

        const conversations = await listConversations(client, parseInt(options.limit));
        output(conversations, options.pretty);
      } finally {
        await client.close();
      }
    });

  cmd
    .command("read")
    .argument("<username>", "Username to read DMs from")
    .description("Read DMs with a user")
    .option("-l, --limit <number>", "Number of messages", "20")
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

        const messages = await readMessages(client, username, parseInt(options.limit));
        output(messages, options.pretty);
      } finally {
        await client.close();
      }
    });

  cmd
    .command("send")
    .argument("<username>", "Username to send DM to")
    .description("Send a DM")
    .requiredOption("-t, --text <text>", "Message text")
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

        const result = await sendMessage(client, username, options.text);
        output(result, options.pretty);
      } finally {
        await client.close();
      }
    });

  return cmd;
}

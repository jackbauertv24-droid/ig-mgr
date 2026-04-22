import { Command } from "commander";
import { IgClient } from "../client";
import { login, loginWithCookies } from "../client/auth";
import { output, outputError } from "../utils/output";
import { sessionExists, loadConfig } from "../utils/config";

export function createAuthCommand(): Command {
  const cmd = new Command("auth");

  cmd
    .command("login")
    .description("Login to Instagram")
    .option("-u, --user <username>", "Instagram username")
    .option("-p, --pass <password>", "Instagram password")
    .option("-c, --cookies <json>", "Session cookies JSON string")
    .option("--headed", "Run in headed mode")
    .action(async (options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        if (options.cookies) {
          const result = await loginWithCookies(client, options.cookies);
          output(result, options.pretty);
        } else if (options.user && options.pass) {
          const result = await login(client, options.user, options.pass);
          output(result, options.pretty);
        } else {
          outputError("Provide --user and --pass, or --cookies");
        }
      } finally {
        await client.close();
      }
    });

  cmd
    .command("status")
    .description("Check authentication status")
    .option("--headed", "Run in headed mode")
    .action(async (options) => {
      const config = { ...loadConfig(), headed: options.headed };
      const client = new IgClient(config);
      await client.init();

      try {
        const loggedIn = await client.isLoggedIn();
        output({ authenticated: loggedIn, sessionExists: sessionExists() }, options.pretty);
      } finally {
        await client.close();
      }
    });

  cmd
    .command("logout")
    .description("Logout and clear session")
    .action(async (options) => {
      await IgClient.logout();
      output({ success: true, message: "Session cleared" }, (options as any).pretty);
    });

  return cmd;
}

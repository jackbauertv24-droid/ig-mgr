#!/usr/bin/env node

import { Command, CommanderError } from "commander";
import { createAuthCommand } from "./cli/auth";
import { createFeedCommand, createExploreCommand } from "./cli/feed";
import { createUserCommand } from "./cli/user";
import { createPostCommand } from "./cli/post";
import { createDmCommand } from "./cli/dm";
import {
  createSearchCommand,
  createFollowCommand,
  createUnfollowCommand,
  createFollowersCommand,
  createFollowingCommand,
} from "./cli/search";
import { outputError } from "./utils/output";

const program = new Command();

program
  .name("ig-mgr")
  .description("LLM-friendly Instagram CLI")
  .version("0.1.0");

program.addCommand(createAuthCommand());
program.addCommand(createFeedCommand());
program.addCommand(createExploreCommand());
program.addCommand(createUserCommand());
program.addCommand(createPostCommand());
program.addCommand(createDmCommand());
program.addCommand(createSearchCommand());
program.addCommand(createFollowCommand());
program.addCommand(createUnfollowCommand());
program.addCommand(createFollowersCommand());
program.addCommand(createFollowingCommand());

program.exitOverride();

process.on("unhandledRejection", (err) => {
  outputError(err instanceof Error ? err.message : String(err));
});

program.parseAsync(process.argv).catch((err) => {
  if (err instanceof CommanderError && err.exitCode === 0) return;
  outputError(err instanceof Error ? err.message : String(err));
});

/**
 * Commands Index - Export all commands and the command registry
 * 
 * This file exports all individual commands and provides a unified
 * command registry for looking up and executing commands.
 */

// Export types
export type {
  CommandContext,
  CommandResult,
  CommandFunction,
  CommandEnvironment,
  CommandMetadata,
  CommandModule,
} from './types';

// Import command implementations
import * as ls from './ls';
import * as cd from './cd';
import * as pwd from './pwd';
import * as mkdir from './mkdir';
import * as touch from './touch';
import * as rm from './rm';
import * as cp from './cp';
import * as mv from './mv';
import * as cat from './cat';
import * as echo from './echo';
import * as clear from './clear';
import * as help from './help';
import * as open from './open';
import * as npm from './npm';
import * as brew from './brew';
import * as exportCmd from './export';

import type { CommandFunction, CommandMetadata } from './types';

/**
 * Command registry - maps command names to their implementations
 */
export const commands: Record<string, CommandFunction> = {
  ls: ls.execute,
  cd: cd.execute,
  pwd: pwd.execute,
  mkdir: mkdir.execute,
  touch: touch.execute,
  rm: rm.execute,
  cp: cp.execute,
  mv: mv.execute,
  cat: cat.execute,
  echo: echo.execute,
  clear: clear.execute,
  help: help.execute,
  open: open.execute,
  npm: npm.execute,
  brew: brew.execute,
  export: exportCmd.execute,
};

/**
 * Command metadata registry - maps command names to their metadata
 */
export const commandMetadata: Record<string, CommandMetadata> = {
  ls: ls.metadata,
  cd: cd.metadata,
  pwd: pwd.metadata,
  mkdir: mkdir.metadata,
  touch: touch.metadata,
  rm: rm.metadata,
  cp: cp.metadata,
  mv: mv.metadata,
  cat: cat.metadata,
  echo: echo.metadata,
  clear: clear.metadata,
  help: help.metadata,
  open: open.metadata,
  npm: npm.metadata,
  brew: brew.metadata,
  export: exportCmd.metadata,
};

/**
 * Check if a command exists
 */
export function hasCommand(name: string): boolean {
  return name in commands;
}

/**
 * Get a command implementation by name
 */
export function getCommand(name: string): CommandFunction | undefined {
  return commands[name];
}

/**
 * Get command metadata by name
 */
export function getMetadata(name: string): CommandMetadata | undefined {
  return commandMetadata[name];
}

/**
 * Get all available command names
 */
export function getCommandNames(): string[] {
  return Object.keys(commands).sort();
}

/**
 * Get all command metadata
 */
export function getAllMetadata(): CommandMetadata[] {
  return Object.values(commandMetadata).sort((a, b) => 
    a.name.localeCompare(b.name)
  );
}

// Re-export individual commands for direct access
export { ls, cd, pwd, mkdir, touch, rm, cp, mv, cat, echo, clear, help, open, npm, brew };

/**
 * Alias for commands registry - maintained for backward compatibility
 * @deprecated Use `commands` instead
 */
export const commandRegistry = commands;

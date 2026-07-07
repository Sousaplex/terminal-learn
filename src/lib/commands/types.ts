/**
 * Command Types - Type definitions for terminal commands
 * 
 * Defines the context, result, and function types for command implementations.
 */

import type { FileSystem } from '../filesystem/FileSystem';

/**
 * Environment state passed to commands
 */
export interface CommandEnvironment {
  /** Current working directory */
  cwd: string;
  /** Previous working directory (for cd -) */
  previousCwd: string;
  /** Environment variables */
  variables: Record<string, string>;
  /** Current user */
  user: string;
  /** Hostname */
  hostname: string;
  /** Home directory path */
  home: string;
}

/**
 * Context passed to command execution
 */
export interface CommandContext {
  /** Virtual filesystem instance */
  fs: FileSystem;
  /** Environment state */
  environment: CommandEnvironment;
  /** Command arguments */
  args: string[];
  /** Raw input line */
  rawInput: string;
  /** Standard input piped from a previous command (empty when not piped) */
  stdin?: string;
  /** True when this command's output is piped into another command (not a tty). */
  pipedOutput?: boolean;
}

/**
 * Result returned from command execution
 */
export interface CommandResult {
  /** Output string to display */
  output: string;
  /** Whether this result is an error */
  error?: boolean;
  /** Exit code (0 = success, non-zero = error) */
  exitCode: number;
  /** New working directory (for cd command) */
  newCwd?: string;
  /** Special signal for terminal actions */
  signal?: 'clear';
}

/**
 * Command function type
 */
export type CommandFunction = (
  context: CommandContext
) => CommandResult | Promise<CommandResult>;

/**
 * Command metadata for help system
 */
export interface CommandMetadata {
  /** Command name */
  name: string;
  /** Short description */
  description: string;
  /** Usage syntax */
  usage: string;
  /** Available options/flags */
  options?: Record<string, string>;
  /** Examples of usage */
  examples?: string[];
}

/**
 * Interface for command module
 */
export interface CommandModule {
  execute: CommandFunction;
  metadata: CommandMetadata;
}

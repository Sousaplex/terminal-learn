/**
 * pwd command - Print working directory
 * 
 * Simply prints the current working directory path.
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'pwd',
  description: 'Print the current working directory',
  usage: 'pwd',
  options: {},
  examples: [
    'pwd',
  ],
};

export function execute(context: CommandContext): CommandResult {
  const { environment } = context;
  
  return {
    output: environment.cwd,
    exitCode: 0,
  };
}

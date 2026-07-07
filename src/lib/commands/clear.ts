/**
 * clear command - Clear the terminal screen
 * 
 * Returns a special signal that tells the terminal to clear its screen.
 */

import type { CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'clear',
  description: 'Clear the terminal screen',
  usage: 'clear',
  options: {},
  examples: [
    'clear',
  ],
};

export function execute(): CommandResult {
  return {
    output: '',
    exitCode: 0,
    signal: 'clear',
  };
}

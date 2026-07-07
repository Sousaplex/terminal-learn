/**
 * help command - Display help information for available commands
 * 
 * Lists all available commands with their descriptions and usage.
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

// Import command metadata
import { metadata as lsMetadata } from './ls';
import { metadata as cdMetadata } from './cd';
import { metadata as pwdMetadata } from './pwd';
import { metadata as mkdirMetadata } from './mkdir';
import { metadata as touchMetadata } from './touch';
import { metadata as rmMetadata } from './rm';
import { metadata as cpMetadata } from './cp';
import { metadata as mvMetadata } from './mv';
import { metadata as catMetadata } from './cat';
import { metadata as echoMetadata } from './echo';
import { metadata as clearMetadata } from './clear';
import { metadata as openMetadata } from './open';
import { metadata as npmMetadata } from './npm';
import { metadata as brewMetadata } from './brew';
import { metadata as exportMetadata } from './export';
import { metadata as grepMetadata } from './grep';
import { metadata as wcMetadata } from './wc';
import { metadata as headMetadata } from './head';
import { metadata as tailMetadata } from './tail';
import { metadata as sortMetadata } from './sort';
import { metadata as uniqMetadata } from './uniq';

export const metadata: CommandMetadata = {
  name: 'help',
  description: 'Display help information for commands',
  usage: 'help [COMMAND]',
  options: {},
  examples: [
    'help',
    'help ls',
  ],
};

// All command metadata in alphabetical order
const allCommands: CommandMetadata[] = [
  brewMetadata,
  catMetadata,
  cdMetadata,
  clearMetadata,
  cpMetadata,
  echoMetadata,
  exportMetadata,
  grepMetadata,
  headMetadata,
  lsMetadata,
  mkdirMetadata,
  mvMetadata,
  npmMetadata,
  openMetadata,
  pwdMetadata,
  rmMetadata,
  sortMetadata,
  tailMetadata,
  touchMetadata,
  uniqMetadata,
  wcMetadata,
];

function formatCommandHelp(cmd: CommandMetadata): string {
  const lines: string[] = [];
  
  lines.push(`\n  ${cmd.name.toUpperCase()}`);
  lines.push(`  ${cmd.description}`);
  lines.push('');
  lines.push(`  Usage: ${cmd.usage}`);
  
  if (cmd.options && Object.keys(cmd.options).length > 0) {
    lines.push('');
    lines.push('  Options:');
    for (const [option, description] of Object.entries(cmd.options)) {
      lines.push(`    ${option.padEnd(6)} ${description}`);
    }
  }
  
  if (cmd.examples && cmd.examples.length > 0) {
    lines.push('');
    lines.push('  Examples:');
    for (const example of cmd.examples) {
      lines.push(`    ${example}`);
    }
  }
  
  return lines.join('\n');
}

export function execute(context: CommandContext): CommandResult {
  const { args } = context;
  
  // If a specific command is requested
  if (args.length > 0) {
    const commandName = args[0].toLowerCase();
    const command = allCommands.find(cmd => cmd.name === commandName);
    
    if (!command) {
      return {
        output: `help: no help topics match '${commandName}'. Try 'help' to see available commands.`,
        exitCode: 1,
      };
    }
    
    return {
      output: formatCommandHelp(command),
      exitCode: 0,
    };
  }
  
  // Show general help with all commands
  const lines: string[] = [];
  
  lines.push('╔══════════════════════════════════════════════════════════════╗');
  lines.push('║               TERMINAL LEARN - COMMAND HELP                  ║');
  lines.push('╚══════════════════════════════════════════════════════════════╝');
  lines.push('');
  lines.push('Available commands:');
  lines.push('');
  
  // Calculate column widths
  const maxNameLength = Math.max(...allCommands.map(cmd => cmd.name.length));
  
  for (const cmd of allCommands) {
    const name = cmd.name.padEnd(maxNameLength);
    const desc = cmd.description;
    lines.push(`  ${name}  -  ${desc}`);
  }
  
  lines.push('');
  lines.push('Type "help [COMMAND]" for more information about a specific command.');
  lines.push('');
  lines.push('Tips:');
  lines.push('  • Use Tab for command completion');
  lines.push('  • Use Up/Down arrow keys for command history');
  lines.push('  • Most commands support --help for quick usage info');
  
  return {
    output: lines.join('\n'),
    exitCode: 0,
  };
}

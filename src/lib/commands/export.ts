/**
 * export command - Set environment variables
 * 
 * Usage: export VAR=value
 *        export VAR="value with spaces"
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'export',
  description: 'Set environment variables',
  usage: 'export VAR=value',
  examples: [
    'export MY_VAR=hello',
    'export PATH="/usr/local/bin:$PATH"',
    'export MY_PROJECT="My Project Name"',
  ],
};

export function execute(context: CommandContext): CommandResult {
  const { args, environment } = context;
  
  if (args.length === 0) {
    // Show current environment variables
    const vars = Object.entries(environment.variables || {})
      .map(([key, value]) => `export ${key}="${value}"`)
      .join('\n');
    
    return {
      output: vars || 'No environment variables set.',
      exitCode: 0,
    };
  }
  
  // Parse VAR=value format
  const arg = args.join(' ');
  const equalsIndex = arg.indexOf('=');
  
  if (equalsIndex === -1) {
    // Just a variable name without value - show current value if exists
    const varName = arg;
    const value = environment.variables?.[varName];
    
    if (value !== undefined) {
      return {
        output: `export ${varName}="${value}"`,
        exitCode: 0,
      };
    }
    
    return {
      output: `export: ${varName} is not set`,
      exitCode: 1,
      error: true,
    };
  }
  
  const varName = arg.substring(0, equalsIndex);
  let value = arg.substring(equalsIndex + 1);
  
  // Remove quotes if present
  if ((value.startsWith('"') && value.endsWith('"')) || 
      (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }
  
  // Expand variables in value (e.g., $PATH)
  const expandedValue = value.replace(/\$([A-Za-z_][A-Za-z0-9_]*)/g, (_, varName) => {
    return environment.variables?.[varName] || '';
  });
  
  // Set the variable in the environment
  if (!environment.variables) {
    environment.variables = {};
  }
  environment.variables[varName] = expandedValue;
  
  return {
    output: '',
    exitCode: 0,
  };
}

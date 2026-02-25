/**
 * cd command - Change directory
 * 
 * Supports:
 * - cd ~ or cd (no args): Change to home directory
 * - cd ..: Go to parent directory
 * - cd -: Go to previous directory
 * - cd /absolute/path: Absolute paths
 * - cd relative/path: Relative paths
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'cd',
  description: 'Change the current working directory',
  usage: 'cd [DIRECTORY]',
  options: {},
  examples: [
    'cd',
    'cd ~',
    'cd /home/user',
    'cd ..',
    'cd -',
  ],
};

export function execute(context: CommandContext): CommandResult {
  const { fs, environment, args } = context;
  
  // No arguments means go to home directory
  if (args.length === 0 || args[0] === '~') {
    const homePath = environment.home;
    
    if (!fs.exists(homePath)) {
      return {
        output: `cd: ${homePath}: No such file or directory`,
        exitCode: 1,
      };
    }
    
    if (!fs.isDirectory(homePath)) {
      return {
        output: `cd: ${homePath}: Not a directory`,
        exitCode: 1,
      };
    }
    
    return {
      output: '',
      exitCode: 0,
      newCwd: homePath,
    };
  }
  
  const target = args[0];
  
  // Handle cd - (go to previous directory)
  if (target === '-') {
    const prevDir = environment.previousCwd;
    
    if (!prevDir) {
      return {
        output: 'cd: OLDPWD not set',
        exitCode: 1,
      };
    }
    
    if (!fs.exists(prevDir)) {
      return {
        output: `cd: ${prevDir}: No such file or directory`,
        exitCode: 1,
      };
    }
    
    if (!fs.isDirectory(prevDir)) {
      return {
        output: `cd: ${prevDir}: Not a directory`,
        exitCode: 1,
      };
    }
    
    return {
      output: prevDir,
      exitCode: 0,
      newCwd: prevDir,
    };
  }
  
  // Resolve the path
  let resolvedPath: string;
  try {
    resolvedPath = fs.resolvePath(target, environment.cwd);
  } catch (error) {
    return {
      output: `cd: ${target}: No such file or directory`,
      exitCode: 1,
    };
  }
  
  // Check if path exists
  if (!fs.exists(resolvedPath)) {
    return {
      output: `cd: ${target}: No such file or directory`,
      exitCode: 1,
    };
  }
  
  // Check if it's a directory
  if (!fs.isDirectory(resolvedPath)) {
    return {
      output: `cd: ${target}: Not a directory`,
      exitCode: 1,
    };
  }
  
  return {
    output: '',
    exitCode: 0,
    newCwd: resolvedPath,
  };
}

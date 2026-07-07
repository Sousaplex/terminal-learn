/**
 * cp command - Copy files and directories
 * 
 * Supports:
 * - -r flag: Copy directories recursively
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'cp',
  description: 'Copy files and directories',
  usage: 'cp [OPTION]... SOURCE DEST\n  cp [OPTION]... SOURCE... DIRECTORY',
  options: {
    '-r': 'copy directories recursively',
    '-R': 'equivalent to -r',
  },
  examples: [
    'cp file.txt backup.txt',
    'cp file.txt /path/to/destination/',
    'cp -r dir1/ dir2/',
  ],
};

export function execute(context: CommandContext): CommandResult {
  const { fs, environment, args } = context;
  
  // Parse options
  let recursive = false;
  const paths: string[] = [];
  
  for (const arg of args) {
    if (arg.startsWith('-') && arg.length > 1) {
      // Handle combined flags
      for (let i = 1; i < arg.length; i++) {
        switch (arg[i]) {
          case 'r':
          case 'R':
            recursive = true;
            break;
        }
      }
    } else if (arg === '--recursive') {
      recursive = true;
    } else if (!arg.startsWith('-')) {
      paths.push(arg);
    }
  }
  
  if (paths.length < 2) {
    return {
      output: 'cp: missing file operand',
      exitCode: 1,
    };
  }
  
  const errors: string[] = [];
  
  // Last argument is the destination
  const destPath = paths[paths.length - 1];
  const sources = paths.slice(0, -1);
  
  // Resolve destination path
  let resolvedDest: string;
  try {
    resolvedDest = fs.resolvePath(destPath, environment.cwd);
  } catch (error) {
    return {
      output: `cp: failed to access '${destPath}': ${error instanceof Error ? error.message : 'Unknown error'}`,
      exitCode: 1,
    };
  }
  
  // Check if destination exists and is a directory
  const destExists = fs.exists(resolvedDest);
  const destIsDir = destExists && fs.isDirectory(resolvedDest);
  
  // If multiple sources, destination must be a directory
  if (sources.length > 1) {
    if (!destExists) {
      return {
        output: `cp: target '${destPath}' is not a directory`,
        exitCode: 1,
      };
    }
    if (!destIsDir) {
      return {
        output: `cp: target '${destPath}' is not a directory`,
        exitCode: 1,
      };
    }
  }
  
  for (const source of sources) {
    try {
      const resolvedSource = fs.resolvePath(source, environment.cwd);
      
      // Check if source exists
      if (!fs.exists(resolvedSource)) {
        errors.push(`cp: cannot stat '${source}': No such file or directory`);
        continue;
      }
      
      const sourceNode = fs.getNode(resolvedSource);
      
      // Check if source is a directory
      if (sourceNode.type === 'directory' && !recursive) {
        errors.push(`cp: -r not specified; omitting directory '${source}'`);
        continue;
      }
      
      // Determine the actual destination path
      let finalDest: string;
      
      if (destIsDir) {
        // Copy into directory with same name
        const sourceName = fs.getBaseName(resolvedSource);
        finalDest = resolvedDest + (resolvedDest.endsWith('/') ? '' : '/') + sourceName;
      } else {
        // Copy to the specified destination path
        finalDest = resolvedDest;
      }
      
      // Perform the copy
      fs.copyNode(resolvedSource, finalDest, true);
    } catch (error) {
      errors.push(`cp: cannot copy '${source}' to '${destPath}': ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  if (errors.length > 0) {
    return {
      output: errors.join('\n'),
      exitCode: 1,
    };
  }
  
  return {
    output: '',
    exitCode: 0,
  };
}

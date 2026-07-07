/**
 * touch command - Create empty files or update timestamps
 * 
 * Creates an empty file if it doesn't exist.
 * Updates the timestamp if the file already exists.
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'touch',
  description: 'Create empty files or update file timestamps',
  usage: 'touch [OPTION]... FILE...',
  options: {},
  examples: [
    'touch newfile.txt',
    'touch file1.txt file2.txt',
  ],
};

export function execute(context: CommandContext): CommandResult {
  const { fs, environment, args } = context;
  
  const paths: string[] = [];
  
  // Filter out options (we don't implement touch options for simplicity)
  for (const arg of args) {
    if (!arg.startsWith('-')) {
      paths.push(arg);
    }
  }
  
  if (paths.length === 0) {
    return {
      output: 'touch: missing file operand',
      exitCode: 1,
    };
  }
  
  const errors: string[] = [];
  
  for (const path of paths) {
    try {
      const resolvedPath = fs.resolvePath(path, environment.cwd);
      
      // Check if parent directory exists
      const parentPath = fs.getDirName(resolvedPath);
      
      if (!fs.exists(parentPath)) {
        errors.push(`touch: cannot touch '${path}': No such file or directory`);
        continue;
      }
      
      if (!fs.isDirectory(parentPath)) {
        errors.push(`touch: cannot touch '${path}': Not a directory`);
        continue;
      }
      
      // Check if file exists
      if (fs.exists(resolvedPath)) {
        const node = fs.getNode(resolvedPath);
        
        // Check if it's a file (can't touch directories)
        if (node.type === 'directory') {
          errors.push(`touch: cannot touch '${path}': Is a directory`);
          continue;
        }
        
        // Update timestamp by writing the same content back
        fs.writeFile(resolvedPath, node.content || '');
      } else {
        // Create empty file
        fs.writeFile(resolvedPath, '');
      }
    } catch (error) {
      errors.push(`touch: cannot touch '${path}': ${error instanceof Error ? error.message : 'Unknown error'}`);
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

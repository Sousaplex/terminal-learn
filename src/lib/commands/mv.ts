/**
 * mv command - Move/rename files and directories
 * 
 * Moves files or directories to a new location or renames them.
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'mv',
  description: 'Move/rename files and directories',
  usage: 'mv [OPTION]... SOURCE DEST\n  mv [OPTION]... SOURCE... DIRECTORY',
  options: {},
  examples: [
    'mv file.txt newname.txt',
    'mv file.txt /path/to/destination/',
    'mv dir1/ dir2/',
  ],
};

export function execute(context: CommandContext): CommandResult {
  const { fs, environment, args } = context;
  
  // Filter out options (mv options not implemented for simplicity)
  const paths: string[] = [];
  
  for (const arg of args) {
    if (!arg.startsWith('-')) {
      paths.push(arg);
    }
  }
  
  if (paths.length < 2) {
    return {
      output: 'mv: missing file operand',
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
      output: `mv: failed to access '${destPath}': ${error instanceof Error ? error.message : 'Unknown error'}`,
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
        output: `mv: target '${destPath}' is not a directory`,
        exitCode: 1,
      };
    }
    if (!destIsDir) {
      return {
        output: `mv: target '${destPath}' is not a directory`,
        exitCode: 1,
      };
    }
  }
  
  for (const source of sources) {
    try {
      const resolvedSource = fs.resolvePath(source, environment.cwd);
      
      // Check if source exists
      if (!fs.exists(resolvedSource)) {
        errors.push(`mv: cannot stat '${source}': No such file or directory`);
        continue;
      }
      
      // Determine the actual destination path
      let finalDest: string;
      
      if (destIsDir) {
        // Move into directory with same name
        const sourceName = fs.getBaseName(resolvedSource);
        finalDest = resolvedDest + (resolvedDest.endsWith('/') ? '' : '/') + sourceName;
      } else {
        // Move to the specified destination path
        finalDest = resolvedDest;
      }
      
      // Check if trying to move into itself
      if (resolvedSource === finalDest || finalDest.startsWith(resolvedSource + '/')) {
        errors.push(`mv: cannot move '${source}' to a subdirectory of itself, '${destPath}/${fs.getBaseName(resolvedSource)}'`);
        continue;
      }
      
      // Perform the move
      fs.moveNode(resolvedSource, finalDest);
    } catch (error) {
      if (error instanceof Error && error.message.includes('File exists')) {
        errors.push(`mv: '${source}' and '${destPath}' are the same file`);
      } else {
        errors.push(`mv: cannot move '${source}' to '${destPath}': ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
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

/**
 * ls command - List directory contents
 * 
 * Supports flags:
 * - -l: Long format listing with permissions, owner, size, date
 * - -a: Show hidden files (starting with .)
 * - -h: Human readable sizes (with -l)
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';
import type { FileNode } from '../filesystem/FileSystem';

export const metadata: CommandMetadata = {
  name: 'ls',
  description: 'List directory contents',
  usage: 'ls [OPTION]... [FILE]...',
  options: {
    '-a': 'do not ignore entries starting with .',
    '-l': 'use a long listing format',
    '-h': 'with -l, print sizes in human readable format',
  },
  examples: [
    'ls',
    'ls -la',
    'ls -lh /home/user',
  ],
};

/**
 * Format file size in human readable format
 */
function formatSize(bytes: number): string {
  if (bytes === 0) return '0';
  const units = ['B', 'K', 'M', 'G', 'T'];
  let size = bytes;
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  if (unitIndex === 0) {
    return `${bytes}`;
  }
  
  return `${Math.round(size * 10) / 10}${units[unitIndex]}`;
}

/**
 * Format date for ls -l output
 */
function formatDate(date: Date): string {
  const now = new Date();
  const isRecent = now.getTime() - date.getTime() < 6 * 30 * 24 * 60 * 60 * 1000; // 6 months
  
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const day = date.getDate().toString().padStart(2, ' ');
  
  if (isRecent) {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${month} ${day} ${hours}:${minutes}`;
  } else {
    const year = date.getFullYear();
    return `${month} ${day}  ${year}`;
  }
}

/**
 * Format a single file entry for long listing
 */
function formatLongEntry(
  node: FileNode,
  humanReadable: boolean
): string {
  const type = node.type === 'directory' ? 'd' : '-';
  // Strip leading type indicator from permissions if present (lesson files may have 'd' prefix)
  const permsWithoutType = (node.permissions || '').replace(/^[d-]/, '');
  const perms = permsWithoutType || (node.type === 'directory' ? 'rwxr-xr-x' : 'rw-r--r--');
  const owner = node.owner || 'user';
  const group = node.group || 'user';
  
  // Calculate size: for files it's content length, for directories it's number of children
  const size = node.type === 'file' 
    ? (node.content?.length || 0)
    : (node.children?.size || 0);
  
  const sizeStr = humanReadable ? formatSize(size).padStart(5) : size.toString().padStart(5);
  const date = formatDate(node.modified || new Date());
  const name = node.name;
  
  return `${type}${perms} 1 ${owner.padEnd(8)} ${group.padEnd(8)} ${sizeStr} ${date} ${name}`;
}

/**
 * Sort files alphabetically (case-insensitive), matching real `ls` default
 * behavior (which does NOT group directories first).
 */
function sortFiles(files: FileNode[]): FileNode[] {
  return [...files].sort((a, b) =>
    a.name.toLowerCase().localeCompare(b.name.toLowerCase())
  );
}

export function execute(context: CommandContext): CommandResult {
  const { fs, environment, args, pipedOutput } = context;
  // When piped into another command, list one entry per line (like real ls).
  const nameSeparator = pipedOutput ? '\n' : '  ';
  
  // Parse options
  let showAll = false;
  let longFormat = false;
  let humanReadable = false;
  const paths: string[] = [];
  
  for (const arg of args) {
    if (arg.startsWith('-') && arg.length > 1) {
      // Handle combined flags like -la or -lh
      for (let i = 1; i < arg.length; i++) {
        switch (arg[i]) {
          case 'a':
            showAll = true;
            break;
          case 'l':
            longFormat = true;
            break;
          case 'h':
            humanReadable = true;
            break;
        }
      }
    } else if (!arg.startsWith('-')) {
      paths.push(arg);
    }
  }
  
  // Default to current directory if no paths specified
  if (paths.length === 0) {
    paths.push('.');
  }
  
  const outputs: string[] = [];
  let hasError = false;
  
  for (let i = 0; i < paths.length; i++) {
    const path = paths[i];
    
    try {
      // Resolve the path
      const resolvedPath = path === '.' ? environment.cwd : fs.resolvePath(path, environment.cwd);
      
      // Check if path exists
      if (!fs.exists(resolvedPath)) {
        outputs.push(`ls: cannot access '${path}': No such file or directory`);
        hasError = true;
        continue;
      }
      
      const node = fs.getNode(resolvedPath);
      
      // If it's a file, just show the file
      if (node.type === 'file') {
        if (longFormat) {
          outputs.push(formatLongEntry(node, humanReadable));
        } else {
          outputs.push(node.name);
        }
        continue;
      }
      
      // It's a directory - list contents
      let files = fs.listDirectory(resolvedPath);

      // Filter hidden files unless -a
      if (!showAll) {
        files = files.filter(f => !f.name.startsWith('.'));
      }

      // Sort files
      files = sortFiles(files);

      // With -a, real ls also lists the . and .. entries first.
      if (showAll) {
        const dot: FileNode = { ...node, name: '.' };
        const parent = node.parent ?? node;
        const dotDot: FileNode = { ...parent, name: '..' };
        files = [dot, dotDot, ...files];
      }
      
      // Format output
      if (paths.length > 1) {
        // Show directory name when listing multiple directories
        outputs.push(`${path}:`);
      }
      
      if (longFormat) {
        outputs.push(files.map(f => formatLongEntry(f, humanReadable)).join('\n'));
      } else {
        outputs.push(files.map(f => f.name).join(nameSeparator));
      }
      
      // Add blank line between multiple directories
      if (i < paths.length - 1) {
        outputs.push('');
      }
    } catch {
      outputs.push(`ls: cannot access '${path}': No such file or directory`);
      hasError = true;
    }
  }
  
  return {
    output: outputs.join('\n'),
    exitCode: hasError ? 1 : 0,
  };
}

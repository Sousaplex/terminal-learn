/**
 * Open Command - Opens files or directories
 * 
 * Simulates opening files with their default applications
 * or opening directories in the file explorer.
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'open',
  description: 'Open files or directories',
  usage: 'open [file/directory]',
  examples: [
    'open .                 # Open current directory',
    'open Documents         # Open Documents folder',
    'open file.txt          # Open file.txt with default app',
    'open index.html        # Open HTML file in browser',
  ],
};

export function execute(context: CommandContext): CommandResult {
  const { args, fs, environment } = context;

  if (args.length === 0) {
    // Open current directory
    return {
      output: `Opening current directory: ${environment.cwd}`,
      exitCode: 0,
    };
  }

  const target = args[0];
  
  // Handle special paths
  let targetPath: string;
  if (target === '.') {
    targetPath = environment.cwd;
  } else if (target === '..') {
    const parent = environment.cwd.split('/').slice(0, -1).join('/') || '/';
    targetPath = parent;
  } else if (target.startsWith('/')) {
    targetPath = target;
  } else {
    targetPath = `${environment.cwd}/${target}`.replace(/\/+/g, '/');
  }

  try {
    const node = fs.getNode(targetPath);
    
    if (node.type === 'directory') {
      return {
        output: `📂 Opening directory: ${targetPath}`,
        exitCode: 0,
      };
    } else {
      // It's a file - determine what "app" would open it
      const extension = target.split('.').pop()?.toLowerCase() || '';
      let app = 'default application';
      
      switch (extension) {
        case 'html':
        case 'htm':
          app = 'web browser 🌐';
          break;
        case 'js':
        case 'ts':
        case 'jsx':
        case 'tsx':
          app = 'code editor 💻';
          break;
        case 'txt':
        case 'md':
          app = 'text editor 📝';
          break;
        case 'pdf':
          app = 'PDF viewer 📄';
          break;
        case 'png':
        case 'jpg':
        case 'jpeg':
        case 'gif':
          app = 'image viewer 🖼️';
          break;
        case 'json':
          app = 'JSON viewer 📋';
          break;
        default:
          app = 'default application';
      }
      
      return {
        output: `📄 Opening "${target}" with ${app}`,
        exitCode: 0,
      };
    }
  } catch (error) {
    return {
      output: `open: ${target}: No such file or directory`,
      error: true,
      exitCode: 1,
    };
  }
}

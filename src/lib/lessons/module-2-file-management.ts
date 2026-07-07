/**
 * Terminal Learning App - Module 2: File Management
 *
 * This module covers file management commands:
 * - touch: Creating files
 * - mkdir: Creating directories
 * - cp: Copying files and directories
 * - mv: Moving and renaming files
 * - rm: Removing files and directories
 */

import type {
  LessonModule,
  FileSystemState,
  ValidationContext,
  ValidationResult,
} from '../../types';

import { success, failure } from './utils';

// =============================================================================
// Module 2: File Management (touch, mkdir, rm, cp, mv)
// =============================================================================

export const fileManagementFSState: FileSystemState = {
  root: {
    name: '/',
    type: 'directory',
    permissions: 'drwxr-xr-x',
    owner: 'root',
    group: 'root',
    createdAt: new Date('2024-01-01'),
    modifiedAt: new Date('2024-01-01'),
    size: 0,
    children: [
      {
        name: 'home',
        type: 'directory',
        permissions: 'drwxr-xr-x',
        owner: 'root',
        group: 'root',
        createdAt: new Date('2024-01-01'),
        modifiedAt: new Date('2024-01-01'),
        size: 0,
        children: [
          {
            name: 'user',
            type: 'directory',
            permissions: 'drwxr-xr-x',
            owner: 'user',
            group: 'user',
            createdAt: new Date('2024-01-01'),
            modifiedAt: new Date('2024-01-01'),
            size: 0,
            children: [
              {
                name: 'template.html',
                type: 'file',
                content: '<!DOCTYPE html>\n<html>\n<body>\n  <h1>Template</h1>\n</body>\n</html>',
                permissions: '-rw-r--r--',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 65,
              },
              {
                name: 'old_file.txt',
                type: 'file',
                content: 'This file will be moved or deleted.',
                permissions: '-rw-r--r--',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 35,
              },
              {
                name: 'projects',
                type: 'directory',
                permissions: 'drwxr-xr-x',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 0,
                children: [
                  {
                    name: 'web',
                    type: 'directory',
                    permissions: 'drwxr-xr-x',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 0,
                    children: [],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  cwd: '/home/user',
};

// Dedicated starting state for the "Clean Up Files" lesson: it needs a
// projects_backup directory to exist so the learner can actually delete it.
export const cleanupFSState: FileSystemState = {
  root: {
    name: '/',
    type: 'directory',
    permissions: 'drwxr-xr-x',
    owner: 'root',
    group: 'root',
    createdAt: new Date('2024-01-01'),
    modifiedAt: new Date('2024-01-01'),
    size: 0,
    children: [
      {
        name: 'home',
        type: 'directory',
        permissions: 'drwxr-xr-x',
        owner: 'root',
        group: 'root',
        createdAt: new Date('2024-01-01'),
        modifiedAt: new Date('2024-01-01'),
        size: 0,
        children: [
          {
            name: 'user',
            type: 'directory',
            permissions: 'drwxr-xr-x',
            owner: 'user',
            group: 'user',
            createdAt: new Date('2024-01-01'),
            modifiedAt: new Date('2024-01-01'),
            size: 0,
            children: [
              {
                name: 'template.html',
                type: 'file',
                content: '<!DOCTYPE html>\n<html>\n<body>\n  <h1>Template</h1>\n</body>\n</html>',
                permissions: '-rw-r--r--',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 65,
              },
              {
                name: 'projects_backup',
                type: 'directory',
                permissions: 'drwxr-xr-x',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 0,
                children: [
                  {
                    name: 'old_index.html',
                    type: 'file',
                    content: '<h1>Old backup</h1>',
                    permissions: '-rw-r--r--',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 19,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  cwd: '/home/user',
};

export const fileManagementModule: LessonModule = {
  id: 'module-2-file-management',
  title: 'File Management',
  description:
    'Learn to create, copy, move, and delete files and directories. Master the essential file operations.',
  difficulty: 'beginner',
  icon: 'folder-tree',
  lessons: [
    // Lesson 2.1: touch
    {
      id: 'lesson-2-1-touch',
      title: 'Creating Files with touch',
      description: 'Learn to create empty files using the touch command.',
      difficulty: 'beginner',
      estimatedTime: 5,
      moduleId: 'module-2-file-management',
      order: 1,
      prerequisites: ['lesson-1-4-cd'],
      content: [
        {
          type: 'text',
          content:
            'The `touch` command creates a new empty file. If the file already exists, it updates the modification timestamp without changing the content.',
        },
        {
          type: 'command',
          content: 'touch myfile.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content:
            'This creates an empty file named myfile.txt in the current directory. You can verify it was created using ls:',
        },
        {
          type: 'command',
          content: 'ls -l myfile.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '-rw-r--r-- 1 user user 0 Jan  1 10:30 myfile.txt',
        },
        {
          type: 'tip',
          content:
            'The size is 0 bytes because the file is empty. You can create multiple files at once: touch file1.txt file2.txt file3.txt',
        },
      ],
      exercise: {
        title: 'Create Your First File',
        objective: 'Create a new file named "hello.txt" using the touch command.',
        startingState: fileManagementFSState,
        startingDirectory: '/home/user',
        hints: [
          'Type "touch hello.txt" to create the file',
          'Use "ls" to verify the file was created',
        ],
        expectedCommands: ['touch hello.txt'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const lastCmd = ctx.lastCommand.trim();
          const hasFile = ctx.filesystem.getNodeOrNull('/home/user/hello.txt') !== null;

          if (hasFile && lastCmd.startsWith('touch')) {
            return success('Perfect! You created your first file with touch.');
          }

          if (lastCmd.startsWith('touch') && !hasFile) {
            return failure(
              'You ran touch, but the file might not have been created with the right name.',
              'Make sure to type "touch hello.txt" exactly'
            );
          }

          return failure('Create a file named hello.txt.', 'Type "touch hello.txt"');
        },
      },
    },
    // Lesson 2.2: mkdir
    {
      id: 'lesson-2-2-mkdir',
      title: 'Creating Directories with mkdir',
      description: 'Learn to create directories and nested directory structures.',
      difficulty: 'beginner',
      estimatedTime: 8,
      moduleId: 'module-2-file-management',
      order: 2,
      prerequisites: ['lesson-2-1-touch'],
      content: [
        {
          type: 'text',
          content:
            'The `mkdir` command (Make Directory) creates a new directory. This is how you organize your files into folders.',
        },
        {
          type: 'command',
          content: 'mkdir myfolder',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content:
            'To create nested directories (directories inside directories that don\'t exist yet), use the `-p` option:',
        },
        {
          type: 'command',
          content: 'mkdir -p projects/web/assets',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '(Creates projects, projects/web, and projects/web/assets)',
        },
        {
          type: 'tip',
          content:
            'The -p flag is very useful! It creates parent directories as needed and doesn\'t complain if the directory already exists.',
        },
        {
          type: 'tip',
          content:
            '💡 Use TAB to auto-complete directory names! Type "mkdir pro" then press TAB to complete to "mkdir projects/"',
        },
      ],
      exercise: {
        title: 'Create a Project Structure',
        objective: 'Create the directory structure: projects/web/index.html',
        startingState: fileManagementFSState,
        startingDirectory: '/home/user',
        hints: [
          'Use "mkdir -p projects/web" to create both directories at once',
          'Then use "touch projects/web/index.html" to create the file',
          'Use TAB to auto-complete: type "touch pro" then press TAB',
        ],
        expectedCommands: ['mkdir -p projects/web', 'touch projects/web/index.html'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const hasProjects = ctx.filesystem.getNodeOrNull('/home/user/projects') !== null;
          const hasWeb = ctx.filesystem.getNodeOrNull('/home/user/projects/web') !== null;
          const hasIndex = ctx.filesystem.getNodeOrNull('/home/user/projects/web/index.html') !== null;

          if (hasProjects && hasWeb && hasIndex) {
            return success('Excellent! You created a nested directory structure with a file inside.');
          }

          if (hasProjects && hasWeb && !hasIndex) {
            return failure(
              'Good! You created the directories. Now create the index.html file inside projects/web/.',
              'Use "touch projects/web/index.html"',
              66
            );
          }

          if (hasProjects && !hasWeb) {
            return failure(
              'You created the projects directory. Now create the web subdirectory.',
              'Use "mkdir projects/web" or "mkdir -p projects/web"',
              33
            );
          }

          return failure(
            'Create the directory structure projects/web and add index.html inside.',
            'Start with "mkdir -p projects/web"'
          );
        },
      },
    },
    // Lesson 2.3: cp files
    {
      id: 'lesson-2-3-cp',
      title: 'Copying Files with cp',
      description: 'Learn to copy files from one location to another.',
      difficulty: 'beginner',
      estimatedTime: 5,
      moduleId: 'module-2-file-management',
      order: 3,
      prerequisites: ['lesson-2-2-mkdir'],
      content: [
        {
          type: 'text',
          content:
            'The `cp` command (Copy) creates a duplicate of a file. The original file stays in place, and a copy is made at the destination.',
        },
        {
          type: 'command',
          content: 'cp template.html backup.html',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content:
            'This creates a copy of template.html named backup.html in the current directory. You can also copy to a different directory:',
        },
        {
          type: 'command',
          content: 'cp template.html projects/web/',
          metadata: { language: 'bash' },
        },
        {
          type: 'warning',
          content:
            'If the destination file already exists, cp will overwrite it without warning! Be careful when copying.',
        },
      ],
      exercise: {
        title: 'Copy a File',
        objective: 'Copy template.html to a new file called index.html.',
        startingState: fileManagementFSState,
        startingDirectory: '/home/user',
        hints: [
          'Type "cp template.html index.html"',
          'Use "ls" to verify both files exist',
        ],
        expectedCommands: ['cp template.html index.html'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const hasTemplate = ctx.filesystem.getNodeOrNull('/home/user/template.html') !== null;
          const hasIndex = ctx.filesystem.getNodeOrNull('/home/user/index.html') !== null;

          if (hasTemplate && hasIndex) {
            return success('Great! You successfully copied the file.');
          }

          if (!hasTemplate) {
            return failure(
              'The template.html file seems to be missing. This is unexpected.',
              'Try resetting the exercise'
            );
          }

          return failure('Copy template.html to index.html.', 'Type "cp template.html index.html"');
        },
      },
    },
    // Lesson 2.4: cp -r
    {
      id: 'lesson-2-4-cp-r',
      title: 'Copying Directories with cp -r',
      description: 'Learn to copy entire directories recursively.',
      difficulty: 'intermediate',
      estimatedTime: 8,
      moduleId: 'module-2-file-management',
      order: 4,
      prerequisites: ['lesson-2-3-cp'],
      content: [
        {
          type: 'text',
          content:
            'To copy a directory and all its contents, you need the `-r` option (recursive). Without it, cp will refuse to copy directories.',
        },
        {
          type: 'command',
          content: 'cp -r projects projects_backup',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content:
            'This creates a complete copy of the projects directory, including all subdirectories and files inside it.',
        },
        {
          type: 'output',
          content: `projects_backup/
└── web/
    └── index.html`,
        },
        {
          type: 'tip',
          content:
            'The -r option is required because copying a directory means copying everything inside it too. Always double-check your source and destination before using cp -r!',
        },
      ],
      exercise: {
        title: 'Copy a Directory',
        objective: 'Copy the projects directory to a new directory called projects_backup.',
        startingState: fileManagementFSState,
        startingDirectory: '/home/user',
        hints: [
          'First, make sure the projects directory exists (create it if needed)',
          'Use "cp -r projects projects_backup" to copy the entire directory',
          'Use "ls -la projects_backup" to verify the copy worked',
        ],
        expectedCommands: ['cp -r projects projects_backup'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const hasBackup = ctx.filesystem.getNodeOrNull('/home/user/projects_backup') !== null;

          if (hasBackup) {
            return success('Perfect! You copied an entire directory structure.');
          }

          return failure(
            'Copy the projects directory to projects_backup.',
            'Use "cp -r projects projects_backup"'
          );
        },
      },
    },
    // Lesson 2.5: mv
    {
      id: 'lesson-2-5-mv',
      title: 'Moving and Renaming with mv',
      description: 'Learn to move and rename files and directories.',
      difficulty: 'beginner',
      estimatedTime: 8,
      moduleId: 'module-2-file-management',
      order: 5,
      prerequisites: ['lesson-2-3-cp'],
      content: [
        {
          type: 'text',
          content:
            'The `mv` command (Move) does two things: it moves files/directories to a new location, and it renames them.',
        },
        {
          type: 'text',
          content: '**Renaming a file:**',
        },
        {
          type: 'command',
          content: 'mv old_file.txt new_file.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content: '**Moving a file to a directory:**',
        },
        {
          type: 'command',
          content: 'mv index.html projects/web/',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content: '**Moving AND renaming at the same time:**',
        },
        {
          type: 'command',
          content: 'mv template.html projects/web/template_backup.html',
          metadata: { language: 'bash' },
        },
        {
          type: 'tip',
          content:
            'Unlike cp, mv doesn\'t need the -r flag for directories. Moving is just changing the path, not creating copies.',
        },
      ],
      exercise: {
        title: 'Move and Rename Files',
        objective: 'Rename old_file.txt to important.txt, then move it into the projects directory.',
        startingState: fileManagementFSState,
        startingDirectory: '/home/user',
        hints: [
          'First, rename with "mv old_file.txt important.txt"',
          'Then move it with "mv important.txt projects/"',
          'Or do both at once: "mv old_file.txt projects/important.txt"',
        ],
        expectedCommands: ['mv old_file.txt important.txt', 'mv old_file.txt projects/important.txt'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const hasOldFile = ctx.filesystem.getNodeOrNull('/home/user/old_file.txt') !== null;
          const hasNewInRoot = ctx.filesystem.getNodeOrNull('/home/user/important.txt') !== null;
          const hasNewInProjects =
            ctx.filesystem.getNodeOrNull('/home/user/projects/important.txt') !== null;

          if (hasNewInProjects) {
            // Verify the file was actually moved, not copied
            if (hasOldFile) {
              return failure(
                'You created the file in projects, but the original still exists. Use mv, not cp.',
                'Use "mv old_file.txt projects/important.txt" to move (not copy) the file',
                75
              );
            }
            return success('Excellent! You moved and renamed the file successfully.');
          }

          if (hasNewInRoot && !hasOldFile) {
            return failure(
              'Good! You renamed the file. Now move it into the projects directory.',
              'Use "mv important.txt projects/"',
              50
            );
          }

          if (hasOldFile) {
            return failure(
              'The file still has its old name. Rename it first.',
              'Use "mv old_file.txt important.txt"'
            );
          }

          return failure(
            'Rename old_file.txt and move it to the projects directory.',
            'Start with "mv old_file.txt important.txt"'
          );
        },
      },
    },
    // Lesson 2.6: rm and rm -r
    {
      id: 'lesson-2-6-rm',
      title: 'Removing Files and Directories',
      description: 'Learn to safely delete files and directories.',
      difficulty: 'intermediate',
      estimatedTime: 10,
      moduleId: 'module-2-file-management',
      order: 6,
      prerequisites: ['lesson-2-5-mv'],
      content: [
        {
          type: 'text',
          content:
            'The `rm` command (Remove) deletes files permanently. Be careful - there\'s no recycle bin in the terminal!',
        },
        {
          type: 'command',
          content: 'rm old_file.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content: 'To delete a directory and all its contents, use the `-r` flag (recursive):',
        },
        {
          type: 'command',
          content: 'rm -r projects_backup',
          metadata: { language: 'bash' },
        },
        {
          type: 'warning',
          content:
            '⚠️ WARNING: rm permanently deletes files. They cannot be recovered. Always double-check before deleting!',
        },
        {
          type: 'text',
          content:
            '**Useful options:**\n• rm -i file.txt - Ask for confirmation before deleting\n• rm -f file.txt - Force delete without confirmation\n• rm -rf directory/ - Force delete directory and contents (DANGEROUS!)',
        },
      ],
      exercise: {
        title: 'Clean Up Files',
        objective:
          'Delete the template.html file, then delete the entire projects_backup directory.',
        startingState: cleanupFSState,
        startingDirectory: '/home/user',
        hints: [
          'Delete the file with "rm template.html"',
          'Delete the directory with "rm -r projects_backup"',
          'Use "ls" to verify the deletions',
        ],
        expectedCommands: ['rm template.html', 'rm -r projects_backup'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const hasTemplate = ctx.filesystem.getNodeOrNull('/home/user/template.html') !== null;
          const hasBackup = ctx.filesystem.getNodeOrNull('/home/user/projects_backup') !== null;

          if (!hasTemplate && !hasBackup) {
            return success(
              'Good! You\'ve cleaned up the files. Remember: rm is permanent, so always be careful!'
            );
          }

          if (!hasTemplate && hasBackup) {
            return failure(
              'Good! You deleted template.html. Now delete the projects_backup directory.',
              'Use "rm -r projects_backup"',
              50
            );
          }

          if (hasTemplate && !hasBackup) {
            return failure(
              'You deleted projects_backup. Now delete template.html.',
              'Use "rm template.html"',
              50
            );
          }

          return failure(
            'Delete template.html and the projects_backup directory.',
            'Use "rm template.html" and "rm -r projects_backup"'
          );
        },
      },
    },
  ],
};

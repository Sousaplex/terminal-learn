import type { LessonModule, FileSystemState } from '../../types';

/**
 * Sample lesson module: Getting Started with Navigation
 * 
 * This module teaches basic terminal navigation commands:
 * - pwd: Print Working Directory
 * - ls: List Directory Contents
 * - cd: Change Directory
 */

// Initial filesystem state for the exercise
export const navigationExerciseState: FileSystemState = {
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
                name: 'Documents',
                type: 'directory',
                permissions: 'drwxr-xr-x',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 0,
                children: [
                  {
                    name: 'projects',
                    type: 'directory',
                    permissions: 'drwxr-xr-x',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 0,
                    children: [],
                  },
                  {
                    name: 'notes.txt',
                    type: 'file',
                    content: 'My notes about terminal commands...',
                    permissions: '-rw-r--r--',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 35,
                  },
                ],
              },
              {
                name: 'Downloads',
                type: 'directory',
                permissions: 'drwxr-xr-x',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 0,
                children: [
                  {
                    name: 'tutorial.pdf',
                    type: 'file',
                    content: 'PDF content...',
                    permissions: '-rw-r--r--',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 1024,
                  },
                ],
              },
              {
                name: '.bashrc',
                type: 'file',
                content: '# Bash configuration file',
                permissions: '-rw-r--r--',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 24,
              },
            ],
          },
        ],
      },
      {
        name: 'etc',
        type: 'directory',
        permissions: 'drwxr-xr-x',
        owner: 'root',
        group: 'root',
        createdAt: new Date('2024-01-01'),
        modifiedAt: new Date('2024-01-01'),
        size: 0,
        children: [
          {
            name: 'hosts',
            type: 'file',
            content: '127.0.0.1 localhost',
            permissions: '-rw-r--r--',
            owner: 'root',
            group: 'root',
            createdAt: new Date('2024-01-01'),
            modifiedAt: new Date('2024-01-01'),
            size: 20,
          },
        ],
      },
      {
        name: 'var',
        type: 'directory',
        permissions: 'drwxr-xr-x',
        owner: 'root',
        group: 'root',
        createdAt: new Date('2024-01-01'),
        modifiedAt: new Date('2024-01-01'),
        size: 0,
        children: [
          {
            name: 'log',
            type: 'directory',
            permissions: 'drwxr-xr-x',
            owner: 'root',
            group: 'root',
            createdAt: new Date('2024-01-01'),
            modifiedAt: new Date('2024-01-01'),
            size: 0,
            children: [
              {
                name: 'syslog',
                type: 'file',
                content: 'System log entries...',
                permissions: '-rw-r--r--',
                owner: 'root',
                group: 'root',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 120,
              },
            ],
          },
        ],
      },
    ],
  },
  cwd: '/home/user',
};

/**
 * Navigation Module - Getting Started with Navigation
 */
export const navigationModule: LessonModule = {
  id: 'module-1-navigation',
  title: 'Getting Started with Navigation',
  description:
    'Learn the essential commands for navigating the filesystem: pwd, ls, and cd. These are the building blocks of terminal navigation.',
  difficulty: 'beginner',
  icon: 'navigation',
  lessons: [
    {
      id: 'lesson-1-1-pwd',
      title: 'Where Am I? The pwd Command',
      description:
        'Learn how to use the pwd command to find your current location in the filesystem.',
      difficulty: 'beginner',
      estimatedTime: 5,
      moduleId: 'module-1-navigation',
      order: 1,
      prerequisites: [],
      content: [
        {
          type: 'text',
          content:
            'When you open a terminal, the first thing you need to know is "Where am I?" The pwd command (Print Working Directory) answers this question by showing your current location in the filesystem.',
        },
        {
          type: 'tip',
          content:
            'pwd stands for "Print Working Directory". It displays the full path from the root directory (/) to your current location.',
        },
        {
          type: 'text',
          content: 'Try running the pwd command in the terminal:',
        },
        {
          type: 'command',
          content: 'pwd',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '/home/user',
        },
        {
          type: 'text',
          content:
            'The output /home/user tells us we are in the "user" directory, which is inside the "home" directory, which is at the root of the filesystem. This is your home directory - a personal space for your files and folders.',
        },
      ],
      exercise: {
        title: 'Practice pwd',
        objective:
          'Use the pwd command to check your current directory location.',
        startingState: navigationExerciseState,
        startingDirectory: '/home/user',
        hints: [
          'Simply type "pwd" and press Enter',
          'The command will display the full path of your current directory',
          'You should see "/home/user" as the output',
        ],
        expectedCommands: ['pwd'],
        validate: (context) => {
          const lastCommand = context.lastCommand.trim();
          if (lastCommand === 'pwd') {
            return {
              success: true,
              message: 'Great job! You now know where you are in the filesystem.',
              progress: 100,
            };
          }
          return {
            success: false,
            message: 'Try running the pwd command to see your current directory.',
            hint: 'Type "pwd" and press Enter',
            progress: 0,
          };
        },
      },
    },
    {
      id: 'lesson-1-2-ls',
      title: "What's Here? The ls Command",
      description:
        'Use the ls command to list the contents of your current directory.',
      difficulty: 'beginner',
      estimatedTime: 8,
      moduleId: 'module-1-navigation',
      order: 2,
      prerequisites: ['lesson-1-1-pwd'],
      content: [
        {
          type: 'text',
          content:
            "Now that you know where you are, let's see what's in your current directory. The ls command (List) shows you all files and folders in your current location.",
        },
        {
          type: 'command',
          content: 'ls',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: 'Documents  Downloads',
        },
        {
          type: 'text',
          content:
            'By default, ls shows a simple list. But you can use options to get more information. The -l option shows a detailed listing:',
        },
        {
          type: 'command',
          content: 'ls -l',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: `drwxr-xr-x 2 user user 4096 Jan  1 10:00 Documents
drwxr-xr-x 2 user user 4096 Jan  1 10:00 Downloads`,
        },
        {
          type: 'text',
          content:
            "The -l output shows: permissions, owner, size, modification date, and name. The 'd' at the start indicates these are directories.",
        },
        {
          type: 'tip',
          content:
            'Use ls -a to show all files, including hidden files (those starting with a dot, like .bashrc). Combine options: ls -la for both detailed and all files.',
        },
      ],
      exercise: {
        title: 'Explore with ls',
        objective: 'Use ls to list the contents of your current directory.',
        startingState: navigationExerciseState,
        startingDirectory: '/home/user',
        hints: [
          'Type "ls" and press Enter to see basic listing',
          'Try "ls -l" for a detailed view with file permissions and sizes',
          'Use "ls -la" to also see hidden files like .bashrc',
        ],
        expectedCommands: ['ls', 'ls -l', 'ls -la'],
        validate: (context) => {
          const lastCommand = context.lastCommand.trim().toLowerCase();
          if (lastCommand.startsWith('ls')) {
            return {
              success: true,
              message: 'Excellent! You can now see what files and directories are available.',
              progress: 100,
            };
          }
          return {
            success: false,
            message: 'Use the ls command to list directory contents.',
            hint: 'Type "ls" and press Enter',
            progress: 0,
          };
        },
      },
    },
    {
      id: 'lesson-1-3-cd',
      title: 'Moving Around with cd',
      description:
        'Learn to navigate between directories using the cd command.',
      difficulty: 'beginner',
      estimatedTime: 10,
      moduleId: 'module-1-navigation',
      order: 3,
      prerequisites: ['lesson-1-2-ls'],
      content: [
        {
          type: 'text',
          content:
            "The cd command (Change Directory) lets you move between folders in the filesystem. It's how you navigate to different locations.",
        },
        {
          type: 'command',
          content: 'cd Documents',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content:
            "After running this command, you're now inside the Documents folder. Verify this with pwd:",
        },
        {
          type: 'command',
          content: 'pwd',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '/home/user/Documents',
        },
        {
          type: 'text',
          content: 'To go back to the parent directory, use cd .. (two dots):',
        },
        {
          type: 'command',
          content: 'cd ..',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content:
            'Some useful cd shortcuts:\n\n• cd .. - Go to parent directory\n• cd ~ or just cd - Go to home directory\n• cd - - Go to previous directory\n• cd / - Go to root directory',
        },
        {
          type: 'warning',
          content:
            'Paths starting with / are absolute paths (from root). Paths without / are relative paths (from current directory).',
        },
      ],
      exercise: {
        title: 'Navigate the Filesystem',
        objective:
          'Navigate to the Documents folder, then navigate to the projects folder inside it.',
        startingState: navigationExerciseState,
        startingDirectory: '/home/user',
        hints: [
          'First, use "cd Documents" to enter the Documents folder',
          'Then use "cd projects" to enter the projects subfolder',
          'Use "pwd" to verify your location after each step',
        ],
        expectedCommands: ['cd Documents', 'cd projects'],
        validate: (context) => {
          const cwd = context.filesystem.cwd;
          if (cwd === '/home/user/Documents/projects') {
            return {
              success: true,
              message: 'Perfect! You successfully navigated to the projects folder.',
              progress: 100,
            };
          }
          if (cwd === '/home/user/Documents') {
            return {
              success: false,
              message: "You're in Documents! Now navigate to the projects folder.",
              hint: 'Type "cd projects" to enter the projects directory',
              progress: 50,
            };
          }
          return {
            success: false,
            message: 'Navigate to the Documents folder first, then to projects.',
            hint: 'Type "cd Documents" to start',
            progress: 0,
          };
        },
      },
    },
  ],
};

/**
 * Export all sample modules
 */
export const sampleModules: LessonModule[] = [navigationModule];

/**
 * Export default for convenience
 */
export default sampleModules;

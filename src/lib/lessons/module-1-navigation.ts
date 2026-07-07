/**
 * Terminal Learning App - Module 1: Navigation
 * 
 * This module covers the fundamental commands for moving around the filesystem:
 * - pwd: Print Working Directory
 * - ls: List directory contents
 * - cd: Change Directory
 */

import type {
  LessonModule,
  FileSystemState,
  ValidationContext,
  ValidationResult,
} from '../../types';

import { success, failure } from './utils';

// =============================================================================
// Module 1: Navigation (pwd, ls, cd)
// =============================================================================

export const navigationModuleFSState: FileSystemState = {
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
                content: '# Bash configuration file\nexport PATH=$PATH:/usr/local/bin',
                permissions: '-rw-r--r--',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 45,
              },
              {
                name: '.config',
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
                content: 'System log entries...\nJan 1 10:00:01 System started\nJan 1 10:05:23 Service initialized',
                permissions: '-rw-r--r--',
                owner: 'root',
                group: 'root',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 85,
              },
              {
                name: 'auth.log',
                type: 'file',
                content: 'Authentication logs...',
                permissions: '-rw-r--r--',
                owner: 'root',
                group: 'root',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 22,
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
            content: '127.0.0.1 localhost\n127.0.1.1 myhostname',
            permissions: '-rw-r--r--',
            owner: 'root',
            group: 'root',
            createdAt: new Date('2024-01-01'),
            modifiedAt: new Date('2024-01-01'),
            size: 40,
          },
        ],
      },
    ],
  },
  cwd: '/home/user',
};

export const navigationModule: LessonModule = {
  id: 'module-1-navigation',
  title: 'Navigation Essentials',
  description:
    'Master the fundamental commands for moving around the filesystem: pwd, ls, and cd. These are the building blocks of terminal navigation.',
  difficulty: 'beginner',
  icon: 'compass',
  lessons: [
    // Lesson 1.1: pwd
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
            'When you open a terminal, the first question you need to answer is: "Where am I?" The `pwd` command (Print Working Directory) tells you exactly where you are in the filesystem.',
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
            'The output `/home/user` tells us we are in the "user" directory, which is inside the "home" directory, which is at the root of the filesystem. This is your home directory - a personal space for your files.',
        },
      ],
      exercise: {
        title: 'Practice pwd',
        objective: 'Use the pwd command to check your current directory location.',
        startingState: navigationModuleFSState,
        startingDirectory: '/home/user',
        hints: [
          'Simply type "pwd" and press Enter',
          'The command will display the full path of your current directory',
          'You should see "/home/user" as the output',
        ],
        expectedCommands: ['pwd'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const lastCmd = ctx.lastCommand.trim().toLowerCase();
          if (lastCmd === 'pwd') {
            return success('Great job! You now know where you are in the filesystem.');
          }
          return failure(
            'Try running the pwd command to see your current directory.',
            'Type "pwd" and press Enter'
          );
        },
      },
    },
    // Lesson 1.2: ls basic
    {
      id: 'lesson-1-2-ls',
      title: "What's Here? The ls Command",
      description: 'Use the ls command to list the contents of your current directory.',
      difficulty: 'beginner',
      estimatedTime: 5,
      moduleId: 'module-1-navigation',
      order: 2,
      prerequisites: ['lesson-1-1-pwd'],
      content: [
        {
          type: 'text',
          content:
            "Now that you know where you are, let's see what's in your current directory. The `ls` command (List) shows you all files and folders in your current location.",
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
            'By default, ls shows a simple list of names. This is useful for a quick look at what\'s available.',
        },
        {
          type: 'tip',
          content:
            'The ls command is one of the most frequently used commands. You\'ll use it hundreds of times per day!',
        },
        {
          type: 'tip',
          content:
            '💡 Try typing "l" and then pressing the TAB key. The terminal should auto-complete it to "ls" for you!',
        },
      ],
      exercise: {
        title: 'Explore with ls',
        objective: 'Use ls to list the contents of your current directory.',
        startingState: navigationModuleFSState,
        startingDirectory: '/home/user',
        hints: [
          'Type "ls" and press Enter to see a basic listing',
          'You should see "Documents" and "Downloads" directories',
        ],
        expectedCommands: ['ls'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const lastCmd = ctx.lastCommand.trim();
          // Accept `ls` and any variant (ls -l, ls Documents, ls -a, ...).
          if (lastCmd === 'ls' || lastCmd.startsWith('ls ')) {
            return success('Excellent! You can now see what files and directories are available.');
          }
          return failure('Use the ls command to list directory contents.', 'Type "ls" and press Enter');
        },
      },
    },
    // Lesson 1.3: ls -la
    {
      id: 'lesson-1-3-ls-la',
      title: 'Hidden Files and Details with ls -la',
      description: 'Learn to use ls options to see hidden files and detailed information.',
      difficulty: 'beginner',
      estimatedTime: 8,
      moduleId: 'module-1-navigation',
      order: 3,
      prerequisites: ['lesson-1-2-ls'],
      content: [
        {
          type: 'text',
          content:
            'The basic `ls` command only shows visible files. But there\'s much more information available! The `-l` option shows a detailed listing with permissions, ownership, size, and modification date.',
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
            "The output shows: permissions, number of links, owner, group, size, date, and name. The 'd' at the start indicates these are directories.",
        },
        {
          type: 'text',
          content:
            'Files that start with a dot (.) are hidden files. They\'re not shown by default. Use the `-a` option to see them:',
        },
        {
          type: 'command',
          content: 'ls -la',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: `drwxr-xr-x 4 user user 4096 Jan  1 10:00 .
drwxr-xr-x 3 user user 4096 Jan  1 10:00 ..
drwxr-xr-x 2 user user 4096 Jan  1 10:00 .config
-rw-r--r-- 1 user user   45 Jan  1 10:00 .bashrc
drwxr-xr-x 2 user user 4096 Jan  1 10:00 Documents
drwxr-xr-x 2 user user 4096 Jan  1 10:00 Downloads`,
        },
        {
          type: 'tip',
          content:
            'Combine options: `ls -la` shows both detailed info AND hidden files. The `.` entry represents the current directory, and `..` represents the parent directory.',
        },
      ],
      exercise: {
        title: 'View Hidden Files',
        objective: 'Use ls with the -la options to see all files including hidden ones.',
        startingState: navigationModuleFSState,
        startingDirectory: '/home/user',
        hints: [
          'Type "ls -la" to see detailed listing with hidden files',
          'Look for files starting with a dot like .bashrc and .config',
        ],
        expectedCommands: ['ls -la', 'ls -al', 'ls -l -a', 'ls -a -l'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const lastCmd = ctx.lastCommand.trim().toLowerCase();
          const parts = lastCmd.split(/\s+/);
          const cmd = parts[0];
          
          // Check if it's the ls command
          if (cmd !== 'ls') {
            return failure('Use the ls command with both -l and -a options.', 'Type "ls -la"');
          }
          
          // Extract all flags from all parts (handle -la, -l -a, -lha, etc.)
          const args = parts.slice(1).join('');
          const flagMatches = args.match(/-[a-z]+/g) || [];
          const allFlags = flagMatches.map(f => f.slice(1)).join(''); // Remove leading '-'
          
          const hasL = allFlags.includes('l');
          const hasA = allFlags.includes('a');
          
          if (hasL && hasA) {
            return success(
              'Perfect! You can now see hidden files like .bashrc and .config, plus detailed information.'
            );
          }
          if (hasL && !hasA) {
            return failure(
              'Good start with -l! Now add the -a flag to see hidden files too.',
              'Use "ls -la" to see both detailed info and hidden files',
              50
            );
          }
          if (!hasL && hasA) {
            return failure(
              'You have the -a flag for hidden files, but need the -l option for detailed listing.',
              'Try "ls -la" for the full detailed listing',
              50
            );
          }
          return failure('Use the ls command with both -l and -a options.', 'Type "ls -la"');
        },
      },
    },
    // Lesson 1.4: cd basic
    {
      id: 'lesson-1-4-cd',
      title: 'Moving Around with cd',
      description: 'Learn to navigate between directories using the cd command.',
      difficulty: 'beginner',
      estimatedTime: 8,
      moduleId: 'module-1-navigation',
      order: 4,
      prerequisites: ['lesson-1-3-ls-la'],
      content: [
        {
          type: 'text',
          content:
            'The `cd` command (Change Directory) lets you move between folders in the filesystem. It\'s how you navigate to different locations.',
        },
        {
          type: 'command',
          content: 'cd Documents',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content: "After running this command, you're now inside the Documents folder. Verify this with pwd:",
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
          type: 'tip',
          content:
            'Useful cd shortcuts:\n• cd .. - Go to parent directory\n• cd ~ or just cd - Go to home directory\n• cd - - Go to previous directory\n• cd / - Go to root directory',
        },
      ],
      exercise: {
        title: 'Navigate to Documents',
        objective: 'Navigate to the Documents folder using the cd command.',
        startingState: navigationModuleFSState,
        startingDirectory: '/home/user',
        hints: [
          'Type "cd Documents" to enter the Documents folder',
          'Use "pwd" to verify your location',
        ],
        expectedCommands: ['cd Documents'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const cwd = ctx.filesystem.cwd;
          if (cwd === '/home/user/Documents') {
            return success('Great! You successfully navigated to the Documents folder.');
          }
          const lastCmd = ctx.lastCommand.trim();
          if (lastCmd.startsWith('cd')) {
            return failure(
              'You tried to cd somewhere, but you\'re not in Documents yet.',
              'Type "cd Documents" to navigate there'
            );
          }
          return failure('Navigate to the Documents folder.', 'Type "cd Documents"');
        },
      },
    },
    // Lesson 1.5: cd paths
    {
      id: 'lesson-1-5-cd-paths',
      title: 'Absolute vs Relative Paths',
      description:
        'Understand the difference between absolute and relative paths when navigating.',
      difficulty: 'beginner',
      estimatedTime: 10,
      moduleId: 'module-1-navigation',
      order: 5,
      prerequisites: ['lesson-1-4-cd'],
      content: [
        {
          type: 'text',
          content:
            'There are two ways to specify paths in the terminal: absolute and relative.',
        },
        {
          type: 'text',
          content:
            '**Absolute paths** start from the root directory (/) and specify the complete path to a location. They work from anywhere.',
        },
        {
          type: 'command',
          content: 'cd /var/log',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '(You are now in /var/log, regardless of where you were before)',
        },
        {
          type: 'text',
          content:
            '**Relative paths** are relative to your current location. They don\'t start with /.',
        },
        {
          type: 'command',
          content: 'cd Documents/projects',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '(This works only if Documents exists in your current directory)',
        },
        {
          type: 'warning',
          content:
            'Paths starting with / are absolute (from root). Paths without / are relative (from current directory). Understanding this distinction is crucial!',
        },
        {
          type: 'text',
          content:
            'You can also combine relative paths:\n• `cd ../..` goes up two levels\n• `cd ./Documents` is the same as `cd Documents`\n• `cd ~/Documents` uses the ~ shortcut for home directory',
        },
      ],
      exercise: {
        title: 'Navigate Using Relative Paths',
        objective:
          'Starting from /home/user, navigate to /var/log using only relative paths (no leading /), then return to /home/user using relative paths.',
        startingState: navigationModuleFSState,
        startingDirectory: '/home/user',
        hints: [
          'To go to /var/log from /home/user: first go up with "cd .." to reach /home, then "cd .." again to reach /, then "cd var/log"',
          'To return: go up twice (cd ../../home/user) or use "cd ~" shortcut',
          'Verify each step with pwd',
        ],
        expectedCommands: ['cd ../../var/log', 'cd ~', 'cd /home/user'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const cwd = ctx.filesystem.cwd;
          const history = ctx.commandHistory.map((c) => c.trim());

          // Check they reached var/log using a RELATIVE path (objective forbids
          // a leading /). `cd ../../var/log` passes; `cd /var/log` does not.
          const wentToVarLog = history.some(
            (cmd) =>
              cmd.startsWith('cd') &&
              cmd.includes('var/log') &&
              !/cd\s+\//.test(cmd)
          );

          if (cwd === '/home/user' && wentToVarLog) {
            return success(
              'Excellent! You successfully navigated to /var/log and back using relative paths.'
            );
          }

          if (cwd === '/var/log') {
            return failure(
              "Perfect! You're now in /var/log. Now navigate back to /home/user using relative paths.",
              'Try "cd ../../home/user" or "cd ~" to return home',
              50
            );
          }

          if (cwd === '/') {
            return failure(
              "You're at the root directory. Now navigate to var/log.",
              'Type "cd var/log"',
              33
            );
          }

          if (cwd === '/home') {
            return failure(
              "You're in /home. Go up one more level to reach root, then navigate to var/log.",
              'Type "cd .." then "cd var/log"',
              25
            );
          }

          return failure(
            'Navigate from /home/user to /var/log using relative paths (cd ../../var/log).',
            'Start with "cd .." to go up to /home'
          );
        },
      },
    },
    // Lesson 1.6: Tab Completion
    {
      id: 'lesson-1-6-tab-completion',
      title: 'Speed Up with Tab Completion',
      description:
        'Learn how to use the TAB key to auto-complete commands and file paths, saving time and reducing typos.',
      difficulty: 'beginner',
      estimatedTime: 5,
      moduleId: 'module-1-navigation',
      order: 6,
      prerequisites: ['lesson-1-5-cd-paths'],
      content: [
        {
          type: 'text',
          content:
            'Typing long file names and paths can be tedious and error-prone. The terminal has a powerful feature called TAB completion that helps you type faster and more accurately.',
        },
        {
          type: 'tip',
          content:
            'Press the TAB key to auto-complete commands, file names, and directory names. It\'s one of the most time-saving features in the terminal!',
        },
        {
          type: 'text',
          content:
            'How Tab Completion Works:\n\n1. Start typing a command or path\n2. Press TAB\n3. The terminal will either:\n   - Complete it fully if there\'s only one match\n   - Complete up to the common prefix if multiple matches\n   - Do nothing if there are no matches',
        },
        {
          type: 'command',
          content: 'cd Doc<TAB>',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: 'cd Documents/',
        },
        {
          type: 'text',
          content:
            'In the example above, you only typed "cd Doc" and then pressed TAB. The terminal automatically completed it to "cd Documents/" because that\'s the only directory starting with "Doc".',
        },
        {
          type: 'text',
          content:
            'Tab completion also works with commands. Try typing just the first few letters of a command and pressing TAB.',
        },
        {
          type: 'command',
          content: 'pw<TAB>',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: 'pwd',
        },
        {
          type: 'warning',
          content:
            'If there are multiple matches, press TAB twice quickly to see all the options. For example, if you have both "Documents" and "Downloads", typing "cd Do<TAB>" will complete to "cd Do" and show you both options.',
        },
        {
          type: 'text',
          content:
            'Pro Tips:\n\n• Use TAB early and often - it prevents typos\n• Directories often get a trailing slash added (/)\n• Commands will complete to the full command name\n• Works with relative and absolute paths',
        },
      ],
      exercise: {
        title: 'Practice Tab Completion',
        objective:
          'Use tab completion to navigate to the Documents/projects directory with minimal typing.',
        startingState: navigationModuleFSState,
        startingDirectory: '/home/user',
        hints: [
          'Type "cd D" then press TAB to complete to Documents',
          'Type "/p" then press TAB to complete to projects/',
          'You should only need to type: cd D<TAB>/p<TAB>',
        ],
        expectedCommands: ['cd Documents/projects'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const cwd = ctx.filesystem.cwd;
          
          if (cwd === '/home/user/Documents/projects') {
            return success(
              'Great job! You successfully used tab completion to navigate quickly.'
            );
          }
          
          if (cwd === '/home/user/Documents') {
            return failure(
              "You're in Documents! Now navigate to the projects folder using tab completion.",
              'Type "cd p" then press TAB',
              50
            );
          }
          
          return failure(
            'Use tab completion to navigate to Documents/projects.',
            'Type "cd D" then press TAB key'
          );
        },
      },
    },
    // Lesson 1.7: Dot and Dot-Dot
    {
      id: 'lesson-1-7-dot-notation',
      title: 'Understanding . and ..',
      description:
        'Learn the special directory notations: . means current directory, .. means parent directory.',
      difficulty: 'beginner',
      estimatedTime: 8,
      moduleId: 'module-1-navigation',
      order: 7,
      prerequisites: ['lesson-1-6-tab-completion'],
      content: [
        {
          type: 'text',
          content:
            'Every directory in Unix-like systems has two special entries: `.` (dot) and `..` (dot-dot). These are not real directories but shortcuts that help you navigate and reference files.',
        },
        {
          type: 'text',
          content:
            '## The Dot (.) - Current Directory\n\nA single dot `.` refers to the current directory. It\'s like saying "right here" or "this folder".',
        },
        {
          type: 'command',
          content: 'cd .',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '(You stay in the same directory - nothing changes!)',
        },
        {
          type: 'text',
          content:
            'The dot is most useful when you want to be explicit about the current location. For example, `ls .` is the same as just `ls`.',
        },
        {
          type: 'text',
          content:
            '## The Dot-Dot (..) - Parent Directory\n\nTwo dots `..` refer to the parent directory - the directory immediately above the current one in the hierarchy.',
        },
        {
          type: 'command',
          content: 'cd ..',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '(You move up one level in the directory tree)',
        },
        {
          type: 'tip',
          content:
            'You can chain dot-dots: `cd ../..` goes up two levels, `cd ../../..` goes up three levels, and so on!',
        },
        {
          type: 'text',
          content:
            '## Common Uses\n\n• `cd ..` - Go to parent directory\n• `cd ../sibling` - Go to sibling directory\n• `ls ../` - List contents of parent directory\n• `cp file.txt ../` - Copy file to parent directory\n• `./script.sh` - Run a script in current directory (Unix safety feature)',
        },
        {
          type: 'warning',
          content:
            'The dot in `./script.sh` is important! Unix systems won\'t run programs in the current directory unless you explicitly tell them to with the `./` prefix. This is a security feature.',
        },
      ],
      exercise: {
        title: 'Navigate Using Dot Notation',
        objective:
          'From /home/user/Documents/projects, navigate to /home/user/Downloads using only relative paths with .. notation.',
        startingState: navigationModuleFSState,
        startingDirectory: '/home/user/Documents/projects',
        hints: [
          'First, go up two levels: cd ../.. (this gets you to /home/user)',
          'Then go into Downloads: cd Downloads',
          'Or do it in one command: cd ../../Downloads',
        ],
        expectedCommands: ['cd ../../Downloads', 'cd ../.. && cd Downloads'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const cwd = ctx.filesystem.cwd;
          
          if (cwd === '/home/user/Downloads') {
            return success(
              'Perfect! You successfully used .. notation to navigate to a sibling directory.'
            );
          }
          
          if (cwd === '/home/user') {
            return failure(
              "Good! You're in the home directory. Now navigate to Downloads.",
              'Type "cd Downloads"',
              66
            );
          }
          
          if (cwd === '/home/user/Documents') {
            return failure(
              "You're in Documents. Go up one more level.",
              'Type "cd .." to reach /home/user',
              33
            );
          }
          
          return failure(
            'Navigate from /home/user/Documents/projects to /home/user/Downloads.',
            'Use "cd ../.." to go up two levels'
          );
        },
      },
    },
  ],
};

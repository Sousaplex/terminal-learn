/**
 * Module 5: Package Managers & Apps (npm, brew, open)
 *
 * This module covers package managers like npm and brew,
 * and how to open files and applications.
 */

import type {
  LessonModule,
  FileSystemState,
  ValidationContext,
  ValidationResult,
} from '../../types';

import { success, failure } from './utils';

// =============================================================================
// Module 5: Package Managers File System State
// =============================================================================

export const packageManagersFSState: FileSystemState = {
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
                name: 'my-project',
                type: 'directory',
                permissions: 'drwxr-xr-x',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 0,
                children: [
                  {
                    name: 'index.html',
                    type: 'file',
                    content: '<!DOCTYPE html>\n<html>\n<body>\n  <h1>My Project</h1>\n</body>\n</html>',
                    permissions: '-rw-r--r--',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 85,
                  },
                  {
                    name: 'script.js',
                    type: 'file',
                    content: 'console.log("Hello World!");',
                    permissions: '-rw-r--r--',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 28,
                  },
                ],
              },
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
                    name: 'readme.txt',
                    type: 'file',
                    content: 'Welcome to my documents!',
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
        ],
      },
      {
        name: 'usr',
        type: 'directory',
        permissions: 'drwxr-xr-x',
        owner: 'root',
        group: 'root',
        createdAt: new Date('2024-01-01'),
        modifiedAt: new Date('2024-01-01'),
        size: 0,
        children: [
          {
            name: 'local',
            type: 'directory',
            permissions: 'drwxr-xr-x',
            owner: 'root',
            group: 'root',
            createdAt: new Date('2024-01-01'),
            modifiedAt: new Date('2024-01-01'),
            size: 0,
            children: [
              {
                name: 'bin',
                type: 'directory',
                permissions: 'drwxr-xr-x',
                owner: 'root',
                group: 'root',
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
  cwd: '/home/user',
};

// =============================================================================
// Module 5: Package Managers & Apps Module Definition
// =============================================================================

export const packageManagersModule: LessonModule = {
  id: 'module-5-package-managers',
  title: 'Package Managers & Apps',
  description:
    'Learn to use package managers like npm and brew, and how to open files and applications.',
  difficulty: 'intermediate',
  icon: 'settings',
  lessons: [
    // Lesson 5.1: The open command
    {
      id: 'lesson-5-1-open',
      title: 'Opening Files with open',
      description:
        'Learn how to open files and directories using the open command.',
      difficulty: 'beginner',
      estimatedTime: 5,
      moduleId: 'module-5-package-managers',
      order: 1,
      prerequisites: [],
      content: [
        {
          type: 'text',
          content:
            'The `open` command is used to open files, directories, and URLs with their default applications. It\'s like double-clicking a file in a graphical file manager.',
        },
        {
          type: 'command',
          content: 'open .',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: 'Opening current directory: /home/user',
        },
        {
          type: 'text',
          content:
            'The dot `.` means "current directory". When you `open .`, it opens your current folder in the file manager.',
        },
        {
          type: 'command',
          content: 'open Documents',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '📂 Opening directory: /home/user/Documents',
        },
        {
          type: 'text',
          content:
            'You can also open files, and they\'ll launch with their default application based on the file extension:',
        },
        {
          type: 'command',
          content: 'open index.html',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '📄 Opening "index.html" with web browser 🌐',
        },
        {
          type: 'tip',
          content:
            'The open command is especially useful when you want to view a file without editing it. It picks the right app automatically based on the file type!',
        },
      ],
      exercise: {
        title: 'Open Files and Directories',
        objective:
          'Use the open command to open the current directory, then open the Documents folder.',
        startingState: packageManagersFSState,
        startingDirectory: '/home/user',
        hints: [
          'Use "open ." to open the current directory',
          'Use "open Documents" to open the Documents folder',
          'Try opening a file too, like "open my-project/index.html"',
        ],
        expectedCommands: ['open .', 'open Documents'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const history = ctx.commandHistory.map((c) => c.trim());
          const openedCurrent = history.some((cmd) => cmd === 'open .');
          const openedDocs = history.some((cmd) => cmd === 'open Documents');
          
          if (openedCurrent && openedDocs) {
            return success(
              'Great! You\'ve mastered the open command. It\'s perfect for quickly viewing files and folders.'
            );
          }
          
          if (openedCurrent) {
            return failure(
              'Good! You opened the current directory. Now open the Documents folder.',
              'Type "open Documents"',
              50
            );
          }
          
          return failure(
            'Use the open command to explore directories.',
            'Start with "open ." to open the current directory'
          );
        },
      },
    },
    // Lesson 5.2: npm basics
    {
      id: 'lesson-5-2-npm',
      title: 'Node Package Manager (npm)',
      description:
        'Learn to initialize projects and install packages with npm.',
      difficulty: 'intermediate',
      estimatedTime: 10,
      moduleId: 'module-5-package-managers',
      order: 2,
      prerequisites: ['lesson-5-1-open'],
      content: [
        {
          type: 'text',
          content:
            '`npm` (Node Package Manager) is the default package manager for Node.js. It helps you install libraries, manage dependencies, and run scripts.',
        },
        {
          type: 'text',
          content:
            '## Starting a New Project\n\nTo create a new Node.js project, use `npm init`. The `-y` flag accepts all defaults:',
        },
        {
          type: 'command',
          content: 'npm init -y',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: 'Wrote to /home/user/package.json:\n\nInitialized a new npm project! 🎉',
        },
        {
          type: 'text',
          content:
            'This creates a `package.json` file that describes your project and its dependencies.',
        },
        {
          type: 'text',
          content:
            '## Installing Packages\n\nTo install a package, use `npm install <package-name>`. For example, to install React:',
        },
        {
          type: 'command',
          content: 'npm install react',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: 'added 3 packages in 1.2s\n\n+ react@18.2.0\n  └── ...\n\nfound 0 vulnerabilities',
        },
        {
          type: 'tip',
          content:
            'Installed packages go into the `node_modules` folder. Never commit this folder to git - it can be regenerated with `npm install`!',
        },
        {
          type: 'text',
          content:
            '## Running Scripts\n\nProjects often define scripts in package.json. Common ones include:',
        },
        {
          type: 'command',
          content: 'npm run dev',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '> my-project@1.0.0 dev\n> vite\n\n  VITE v5.0.0  ready in 312 ms\n\n  ➜  Local:   http://localhost:5173/',
        },
        {
          type: 'text',
          content:
            'Common npm commands:\n\n• `npm init -y` - Create new project\n• `npm install <pkg>` - Install a package\n• `npm install` - Install all dependencies\n• `npm run <script>` - Run a script\n• `npm start` - Run the start script',
        },
      ],
      exercise: {
        title: 'Create and Run an npm Project',
        objective:
          'Navigate to my-project, initialize an npm project, install a package, and run the dev script.',
        startingState: packageManagersFSState,
        startingDirectory: '/home/user',
        hints: [
          'Navigate to my-project: cd my-project',
          'Initialize npm: npm init -y',
          'Install a package: npm install react',
          'Run the dev server: npm run dev',
        ],
        expectedCommands: ['cd my-project', 'npm init -y', 'npm install react', 'npm run dev'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const cwd = ctx.filesystem.cwd;
          const history = ctx.commandHistory.map((c) => c.trim());
          
          const inProject = cwd === '/home/user/my-project';
          const ranInit = history.some((cmd) => cmd === 'npm init -y');
          const ranInstall = history.some((cmd) => cmd === 'npm install react' || cmd === 'npm i react');
          const ranDev = history.some((cmd) => cmd === 'npm run dev');
          
          if (inProject && ranInit && ranInstall && ranDev) {
            return success(
              'Excellent! You\'ve created an npm project, installed a package, and ran the dev server!'
            );
          }
          
          if (inProject && ranInit && ranInstall) {
            return failure(
              'Perfect! Project initialized and package installed. Now run the dev server.',
              'Type "npm run dev"',
              75
            );
          }
          
          if (inProject && ranInit) {
            return failure(
              'Project initialized! Now install a package.',
              'Type "npm install react"',
              50
            );
          }
          
          if (inProject) {
            return failure(
              'You\'re in the project folder. Initialize npm now.',
              'Type "npm init -y"',
              25
            );
          }
          
          return failure(
            'Navigate to the my-project folder first.',
            'Type "cd my-project"'
          );
        },
      },
    },
    // Lesson 5.3: Homebrew
    {
      id: 'lesson-5-3-brew',
      title: 'Homebrew Package Manager',
      description:
        'Learn to install system packages using Homebrew on macOS.',
      difficulty: 'intermediate',
      estimatedTime: 8,
      moduleId: 'module-5-package-managers',
      order: 3,
      prerequisites: ['lesson-5-2-npm'],
      content: [
        {
          type: 'text',
          content:
            '`brew` (Homebrew) is the missing package manager for macOS. It makes installing command-line tools and applications as easy as `brew install <package>`.',
        },
        {
          type: 'text',
          content:
            '## Installing Packages\n\nTo install a program, simply use `brew install`:',
        },
        {
          type: 'command',
          content: 'brew install git',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '==> Downloading git-2.43.0...\n==> Pouring git-2.43.0.catalina.bottle.tar.gz\n🍺  git 2.43.0 is installed! (18.5 MB)',
        },
        {
          type: 'tip',
          content:
            '🍺 The beer emoji is Homebrew\'s mascot! It appears in many of its output messages.',
        },
        {
          type: 'text',
          content:
            '## Searching for Packages\n\nNot sure of the exact name? Use `brew search`:',
        },
        {
          type: 'command',
          content: 'brew search node',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '==> Formulae\nnode  node@18  node@16  node@14',
        },
        {
          type: 'text',
          content:
            '## Listing Installed Packages\n\nSee what you\'ve installed with `brew list`:',
        },
        {
          type: 'command',
          content: 'brew list',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '==> Installed Formulae (4)\nnode  20.10.0\ngit   2.43.0\nwget  1.21.4\ntree  2.1.1',
        },
        {
          type: 'text',
          content:
            'Common brew commands:\n\n• `brew install <formula>` - Install a package\n• `brew search <term>` - Search for packages\n• `brew list` - Show installed packages\n• `brew update` - Update Homebrew itself\n• `brew upgrade` - Upgrade all packages\n• `brew uninstall <formula>` - Remove a package',
        },
      ],
      exercise: {
        title: 'Install Packages with Homebrew',
        objective:
          'Use brew to search for a package, install it, and list your installed packages.',
        startingState: packageManagersFSState,
        startingDirectory: '/home/user',
        hints: [
          'Search for node: brew search node',
          'Install node: brew install node',
          'Check installed: brew list',
        ],
        expectedCommands: ['brew search node', 'brew install node', 'brew list'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const history = ctx.commandHistory.map((c) => c.trim());
          
          const searched = history.some((cmd) => cmd === 'brew search node');
          const installed = history.some((cmd) => cmd === 'brew install node');
          const listed = history.some((cmd) => cmd === 'brew list');
          
          if (searched && installed && listed) {
            return success(
              '🍺 Perfect! You\'re now familiar with Homebrew, the essential macOS package manager!'
            );
          }
          
          if (searched && installed) {
            return failure(
              'Great! You searched and installed. Now list your packages.',
              'Type "brew list"',
              66
            );
          }
          
          if (searched) {
            return failure(
              'Good! You searched for a package. Now install one.',
              'Type "brew install node"',
              33
            );
          }
          
          return failure(
            'Start by searching for a package with Homebrew.',
            'Type "brew search node"'
          );
        },
      },
    },
  ],
};

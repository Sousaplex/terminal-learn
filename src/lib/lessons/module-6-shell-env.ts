/**
 * Module 6: Shell & Environment Variables
 * 
 * Teaches shell basics, environment variables, and configuration
 */

import type { LessonModule, FileSystemState, ValidationContext, ValidationResult } from '../../types';
import { success, failure } from './utils';

// =============================================================================
// Module 6: Shell & Environment Variables
// =============================================================================

export const shellEnvFSState: FileSystemState = {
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
                name: '.bashrc',
                type: 'file',
                content: '# ~/.bashrc: executed by bash(1) for non-login shells.\nexport PATH="$PATH:/usr/local/bin"\nalias ll="ls -la"\nalias ..="cd .."',
                permissions: '-rw-r--r--',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 120,
              },
              {
                name: 'scripts',
                type: 'directory',
                permissions: 'drwxr-xr-x',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 0,
                children: [
                  {
                    name: 'hello.sh',
                    type: 'file',
                    content: '#!/bin/bash\necho "Hello, World!"',
                    permissions: '-rwxr-xr-x',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 35,
                  },
                  {
                    name: 'backup.sh',
                    type: 'file',
                    content: '#!/bin/bash\n# Backup script\necho "Backing up..."',
                    permissions: '-rw-r--r--',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 50,
                  },
                ],
              },
              {
                name: 'project',
                type: 'directory',
                permissions: 'drwxr-xr-x',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 0,
                children: [
                  {
                    name: 'config.env',
                    type: 'file',
                    content: 'API_KEY=your_api_key_here\nDATABASE_URL=localhost:5432\nDEBUG=true',
                    permissions: '-rw-r--r--',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 65,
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

export const shellEnvModule: LessonModule = {
  id: 'module-6-shell-env',
  title: 'Shell & Environment',
  description:
    'Learn about the shell, environment variables, and configuration files that customize your terminal experience.',
  difficulty: 'advanced',
  icon: 'settings',
  lessons: [
    // Lesson 6.1: What is the Shell?
    {
      id: 'lesson-6-1-shell-intro',
      title: 'What is the Shell?',
      description:
        'Understand what a shell is and how it interprets your commands.',
      difficulty: 'intermediate',
      estimatedTime: 8,
      moduleId: 'module-6-shell-env',
      order: 1,
      prerequisites: ['lesson-1-7-dot-notation'],
      content: [
        {
          type: 'text',
          content:
            'The **shell** is a program that takes your typed commands and translates them into instructions for the computer. Think of it as a translator between you and the operating system.',
        },
        {
          type: 'text',
          content:
            'Common shells include:\n\n• **bash** (Bourne Again Shell) - Most common on Linux\n• **zsh** (Z Shell) - Default on macOS since Catalina\n• **fish** (Friendly Interactive Shell) - User-friendly\n• **sh** (Bourne Shell) - Original Unix shell',
        },
        {
          type: 'tip',
          content:
            'You can check which shell you\'re using by running the command `echo $SHELL`',
        },
        {
          type: 'text',
          content:
            'The shell does several things:\n\n1. Displays the prompt (like `user@hostname:~$`)\n2. Reads your command input\n3. Interprets special characters (*, ?, |, etc.)\n4. Locates and executes programs\n5. Returns output and displays results',
        },
        {
          type: 'command',
          content: 'echo $SHELL',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '/bin/bash',
        },
        {
          type: 'text',
          content:
            'The shell also runs startup files when it starts. For bash, these include:\n\n• `/etc/profile` - System-wide settings\n• `~/.bash_profile` - User settings (login shells)\n• `~/.bashrc` - User settings (interactive shells)\n• `~/.bash_logout` - Runs when you exit',
        },
      ],
      exercise: {
        title: 'Explore the Shell',
        objective:
          'View the contents of the .bashrc file to see shell configuration.',
        startingState: shellEnvFSState,
        startingDirectory: '/home/user',
        hints: [
          'The .bashrc file is in your home directory',
          'Use cat to view its contents',
          'Remember that files starting with . are hidden',
        ],
        expectedCommands: ['cat .bashrc'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const usedCat = ctx.commandHistory.some(cmd => cmd.trim().startsWith('cat'));
          const usedBashrc = ctx.commandHistory.some(cmd => cmd.includes('.bashrc'));
          
          if (usedCat && usedBashrc) {
            return success(
              'Great! You viewed the shell configuration file. This is where aliases and environment variables are often set.'
            );
          }
          
          return failure(
            'View the .bashrc file to see shell configuration.',
            'Type "cat .bashrc"'
          );
        },
      },
    },
    
    // Lesson 6.2: Environment Variables
    {
      id: 'lesson-6-2-env-vars',
      title: 'Environment Variables',
      description:
        'Learn about environment variables that configure your shell session.',
      difficulty: 'advanced',
      estimatedTime: 10,
      moduleId: 'module-6-shell-env',
      order: 2,
      prerequisites: ['lesson-6-1-shell-intro'],
      content: [
        {
          type: 'text',
          content:
            '**Environment variables** are named values that affect how the shell and programs behave. They store information like your username, home directory, and preferred editor.',
        },
        {
          type: 'text',
          content:
            'Common environment variables:\n\n• `$HOME` - Your home directory path\n• `$USER` - Your username\n• `$PATH` - Directories to search for commands\n• `$SHELL` - Your current shell\n• `$PWD` - Current working directory\n• `$OLDPWD` - Previous working directory',
        },
        {
          type: 'command',
          content: 'echo $HOME',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '/home/user',
        },
        {
          type: 'text',
          content:
            'To see all environment variables, use the `env` or `printenv` command.',
        },
        {
          type: 'command',
          content: 'env',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: 'HOME=/home/user\nUSER=user\nPATH=/usr/local/bin:/usr/bin:/bin\nSHELL=/bin/bash\n...',
        },
        {
          type: 'tip',
          content:
            'Environment variables are written in ALL_CAPS by convention. Use $ to access their values.',
        },
        {
          type: 'text',
          content:
            'The `$PATH` variable is especially important. It lists directories (separated by colons) where the shell looks for executable programs.',
        },
        {
          type: 'command',
          content: 'echo $PATH',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',
        },
      ],
      exercise: {
        title: 'View Environment Variables',
        objective:
          'Display the values of HOME, USER, and PATH environment variables.',
        startingState: shellEnvFSState,
        startingDirectory: '/home/user',
        hints: [
          'Use echo $HOME to see your home directory',
          'Use echo $USER to see your username',
          'Use echo $PATH to see the command search path',
        ],
        expectedCommands: ['echo $HOME', 'echo $USER', 'echo $PATH'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const history = ctx.commandHistory.map(cmd => cmd.trim());
          // Accept quoted/braced forms too: echo "$HOME", echo ${HOME}, etc.
          const echoed = (name: string) =>
            history.some(cmd => /^echo\b/.test(cmd) && new RegExp(`\\$\\{?${name}\\}?`).test(cmd));
          const checkedHome = echoed('HOME');
          const checkedUser = echoed('USER');
          const checkedPath = echoed('PATH');
          
          const count = [checkedHome, checkedUser, checkedPath].filter(Boolean).length;
          
          if (count === 3) {
            return success(
              'Excellent! You\'ve explored the key environment variables.'
            );
          }
          
          if (count >= 1) {
            return failure(
              `Good start! You've checked ${count}/3 variables. Check the rest.`,
              'Try: echo $HOME, echo $USER, echo $PATH',
              (count / 3) * 100
            );
          }
          
          return failure(
            'View environment variables using echo.',
            'Type "echo $HOME"'
          );
        },
      },
    },
    
    // Lesson 6.3: Setting Variables with export
    {
      id: 'lesson-6-3-export',
      title: 'Setting Environment Variables',
      description:
        'Learn to create and modify environment variables using export.',
      difficulty: 'advanced',
      estimatedTime: 12,
      moduleId: 'module-6-shell-env',
      order: 3,
      prerequisites: ['lesson-6-2-env-vars'],
      content: [
        {
          type: 'text',
          content:
            'You can create your own environment variables using the `export` command. These variables will be available to the current shell and any programs it launches.',
        },
        {
          type: 'command',
          content: 'export MY_NAME="Alice"',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content:
            'Now you can use this variable just like any other:',
        },
        {
          type: 'command',
          content: 'echo $MY_NAME',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: 'Alice',
        },
        {
          type: 'warning',
          content:
            'Variables set with export only last for the current shell session. When you close the terminal, they\'re gone! To make them permanent, add them to your ~/.bashrc file.',
        },
        {
          type: 'text',
          content:
            'You can also append to existing variables, commonly used with PATH:',
        },
        {
          type: 'command',
          content: 'export PATH="$PATH:/usr/local/bin"',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content:
            'This adds `/usr/local/bin` to the end of PATH. The `$PATH` expands to the current value, and we append the new directory.',
        },
        {
          type: 'text',
          content:
            'Common uses for export:\n\n• Setting API keys for development\n• Configuring application preferences\n• Adding directories to PATH\n• Setting default editor (EDITOR variable)\n• Locale settings (LANG, LC_ALL)',
        },
      ],
      exercise: {
        title: 'Create Environment Variables',
        objective:
          'Set a custom environment variable called MY_PROJECT and assign it a value.',
        startingState: shellEnvFSState,
        startingDirectory: '/home/user',
        hints: [
          'Use export MY_PROJECT="your-value"',
          'Then verify with echo $MY_PROJECT',
          'The value can be anything you choose',
        ],
        expectedCommands: ['export MY_PROJECT=', 'echo $MY_PROJECT'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const usedExport = ctx.commandHistory.some(cmd => 
            cmd.trim().startsWith('export MY_PROJECT=')
          );
          const checkedVar = ctx.commandHistory.some(cmd => 
            cmd.trim() === 'echo $MY_PROJECT'
          );
          
          if (usedExport && checkedVar) {
            return success(
              'Perfect! You created and verified an environment variable.'
            );
          }
          
          if (usedExport) {
            return failure(
              'Variable created! Now verify it with echo.',
              'Type "echo $MY_PROJECT"',
              50
            );
          }
          
          return failure(
            'Create an environment variable using export.',
            'Type: export MY_PROJECT="my-value"'
          );
        },
      },
    },
    
    // Lesson 6.4: Running Shell Scripts
    {
      id: 'lesson-6-4-scripts',
      title: 'Running Shell Scripts',
      description:
        'Learn to execute shell scripts and understand the shebang line.',
      difficulty: 'advanced',
      estimatedTime: 10,
      moduleId: 'module-6-shell-env',
      order: 4,
      prerequisites: ['lesson-6-3-export'],
      content: [
        {
          type: 'text',
          content:
            'A **shell script** is a text file containing multiple commands that can be executed together. Scripts automate repetitive tasks.',
        },
        {
          type: 'text',
          content:
            'The first line of a script is called the **shebang** (`#!`). It tells the system which interpreter to use:',
        },
        {
          type: 'command',
          content: '#!/bin/bash',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content:
            'This tells the system to use `/bin/bash` to run the script. You might also see `#!/bin/sh` or `#!/usr/bin/env bash`.',
        },
        {
          type: 'text',
          content:
            'To run a script in the current directory, you must use `./`:',
        },
        {
          type: 'command',
          content: './scripts/hello.sh',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: 'Hello, World!',
        },
        {
          type: 'warning',
          content:
            'The `./` is required for security! The shell only searches PATH for commands, not the current directory. This prevents accidentally running malicious scripts.',
        },
        {
          type: 'text',
          content:
            'Scripts must have execute permission to run. If you get "Permission denied", make it executable:',
        },
        {
          type: 'command',
          content: 'chmod +x scripts/backup.sh',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content:
            'Alternatively, you can run any script by passing it to the shell explicitly:',
        },
        {
          type: 'command',
          content: 'bash scripts/backup.sh',
          metadata: { language: 'bash' },
        },
      ],
      exercise: {
        title: 'Run a Shell Script',
        objective:
          'Navigate to the scripts directory and run the hello.sh script.',
        startingState: shellEnvFSState,
        startingDirectory: '/home/user',
        hints: [
          'Navigate to scripts: cd scripts',
          'Run with: ./hello.sh',
          'Remember the ./ prefix!',
        ],
        expectedCommands: ['cd scripts', './hello.sh'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const cwd = ctx.filesystem.cwd;
          const history = ctx.commandHistory.map(cmd => cmd.trim());
          // The script lives in scripts/. Accept running it from that directory
          // (cd scripts, then ./hello.sh) or by its relative path from home.
          const ranScript =
            history.includes('./scripts/hello.sh') ||
            (history.includes('cd scripts') && history.includes('./hello.sh'));

          if (ranScript) {
            return success(
              'Excellent! You successfully ran a shell script. This is how automation works in Unix systems!'
            );
          }
          
          if (cwd === '/home/user/scripts') {
            return failure(
              "You're in the scripts directory. Now run the script.",
              'Type: ./hello.sh',
              50
            );
          }
          
          return failure(
            'Navigate to the scripts directory and run hello.sh.',
            'Type: cd scripts'
          );
        },
      },
    },
  ],
};

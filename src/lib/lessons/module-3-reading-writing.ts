/**
 * Module 3: Reading & Writing (cat, echo, redirects)
 *
 * This module teaches users how to view file contents with cat,
 * create files with echo, and use redirects to manage file content.
 */

import type {
  LessonModule,
  FileSystemState,
  ValidationContext,
  ValidationResult,
} from '../../types';

import { success, failure } from './utils';

// =============================================================================
// Module 3: Reading & Writing (cat, echo, redirects)
// =============================================================================

export const readingWritingFSState: FileSystemState = {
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
                name: 'notes.txt',
                type: 'file',
                content: 'Shopping list:\n- Milk\n- Eggs\n- Bread',
                permissions: '-rw-r--r--',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 35,
              },
              {
                name: 'tasks.txt',
                type: 'file',
                content: 'TODO:\n- Learn terminal\n- Practice commands',
                permissions: '-rw-r--r--',
                owner: 'user',
                group: 'user',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 38,
              },
            ],
          },
        ],
      },
    ],
  },
  cwd: '/home/user',
};

export const readingWritingModule: LessonModule = {
  id: 'module-3-reading-writing',
  title: 'Reading & Writing Files',
  description:
    'Learn to view file contents with cat, create files with echo, and use redirects to manage file content.',
  difficulty: 'beginner',
  icon: 'file-text',
  lessons: [
    // Lesson 3.1: cat basic
    {
      id: 'lesson-3-1-cat',
      title: 'Viewing Files with cat',
      description: 'Learn to display file contents using the cat command.',
      difficulty: 'beginner',
      estimatedTime: 5,
      moduleId: 'module-3-reading-writing',
      order: 1,
      prerequisites: ['lesson-1-2-ls'],
      content: [
        {
          type: 'text',
          content:
            'The `cat` command (Concatenate) displays the contents of a file. It\'s the simplest way to view what\'s inside a file.',
        },
        {
          type: 'command',
          content: 'cat notes.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: `Shopping list:
- Milk
- Eggs
- Bread`,
        },
        {
          type: 'text',
          content:
            'The cat command outputs the entire file content to the terminal. It\'s great for small files.',
        },
        {
          type: 'tip',
          content:
            'cat works best for files that fit on one screen. For longer files, commands like less or more are better (we\'ll cover those later).',
        },
      ],
      exercise: {
        title: 'View File Contents',
        objective: 'Use cat to view the contents of notes.txt.',
        startingState: readingWritingFSState,
        startingDirectory: '/home/user',
        hints: [
          'Type "cat notes.txt" to view the file',
          'You should see a shopping list with Milk, Eggs, and Bread',
        ],
        expectedCommands: ['cat notes.txt'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const lastCmd = ctx.lastCommand.trim();
          // Accept cat notes.txt and reasonable variants (./notes.txt, extra files).
          if (lastCmd.startsWith('cat ') && lastCmd.includes('notes.txt')) {
            return success('Great! You viewed the contents of notes.txt.');
          }
          if (lastCmd.startsWith('cat ')) {
            return failure('You used cat, but on the wrong file.', 'Type "cat notes.txt"');
          }
          return failure('Use cat to view notes.txt.', 'Type "cat notes.txt"');
        },
      },
    },
    // Lesson 3.2: cat multiple files
    {
      id: 'lesson-3-2-cat-multiple',
      title: 'Combining Files with cat',
      description: 'Learn to concatenate multiple files together.',
      difficulty: 'beginner',
      estimatedTime: 8,
      moduleId: 'module-3-reading-writing',
      order: 2,
      prerequisites: ['lesson-3-1-cat'],
      content: [
        {
          type: 'text',
          content:
            'cat can display multiple files one after another. Just list them all as arguments:',
        },
        {
          type: 'command',
          content: 'cat notes.txt tasks.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: `Shopping list:
- Milk
- Eggs
- Bread
TODO:
- Learn terminal
- Practice commands`,
        },
        {
          type: 'text',
          content:
            'This is where cat gets its name - concatenate means to link together. You can also combine files and save the output:',
        },
        {
          type: 'command',
          content: 'cat notes.txt tasks.txt > all_items.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'tip',
          content:
            'The > symbol redirects output to a file. We\'ll learn more about redirects in the next lessons!',
        },
      ],
      exercise: {
        title: 'Combine Two Files',
        objective: 'Use cat to combine notes.txt and tasks.txt into a new file called combined.txt.',
        startingState: readingWritingFSState,
        startingDirectory: '/home/user',
        hints: [
          'Use the > redirect operator: "cat notes.txt tasks.txt > combined.txt"',
          'Then use "cat combined.txt" to verify the result',
        ],
        expectedCommands: ['cat notes.txt tasks.txt > combined.txt'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const hasCombined = ctx.filesystem.getNodeOrNull('/home/user/combined.txt') !== null;

          if (hasCombined) {
            return success('Perfect! You combined two files into one.');
          }

          const lastCmd = ctx.lastCommand.trim();
          if (lastCmd.includes('cat') && lastCmd.includes('notes.txt') && lastCmd.includes('tasks.txt') && !lastCmd.includes('>')) {
            return failure(
              'You displayed both files, but didn\'t save the output. Use the > redirect.',
              'Type "cat notes.txt tasks.txt > combined.txt"',
              50
            );
          }

          return failure(
            'Combine notes.txt and tasks.txt into combined.txt.',
            'Type "cat notes.txt tasks.txt > combined.txt"'
          );
        },
      },
    },
    // Lesson 3.3: echo
    {
      id: 'lesson-3-3-echo',
      title: 'Printing Text with echo',
      description: 'Learn to display text using the echo command.',
      difficulty: 'beginner',
      estimatedTime: 5,
      moduleId: 'module-3-reading-writing',
      order: 3,
      prerequisites: ['lesson-3-1-cat'],
      content: [
        {
          type: 'text',
          content:
            'The `echo` command prints text to the terminal. It\'s useful for displaying messages or creating files with content.',
        },
        {
          type: 'command',
          content: 'echo "Hello, World!"',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: 'Hello, World!',
        },
        {
          type: 'text',
          content: 'You can also use echo without quotes for simple text:',
        },
        {
          type: 'command',
          content: 'echo Welcome to the terminal',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: 'Welcome to the terminal',
        },
        {
          type: 'tip',
          content:
            'echo is often combined with redirects (>) to create files with specific content.',
        },
      ],
      exercise: {
        title: 'Print a Message',
        objective: 'Use echo to print "Learning terminal commands!"',
        startingState: readingWritingFSState,
        startingDirectory: '/home/user',
        hints: ['Type \'echo "Learning terminal commands!"\'', 'Or without quotes: echo Learning terminal commands!'],
        expectedCommands: ['echo "Learning terminal commands!"', 'echo Learning terminal commands!'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const lastCmd = ctx.lastCommand.trim().toLowerCase();
          if (lastCmd.includes('echo') && lastCmd.includes('learning')) {
            return success('Good! You used echo to print text.');
          }
          return failure('Use echo to print a message.', 'Type \'echo "Learning terminal commands!"\'');
        },
      },
    },
    // Lesson 3.4: echo >
    {
      id: 'lesson-3-4-echo-redirect',
      title: 'Creating Files with echo >',
      description: 'Learn to create files with content using echo and redirects.',
      difficulty: 'beginner',
      estimatedTime: 8,
      moduleId: 'module-3-reading-writing',
      order: 4,
      prerequisites: ['lesson-3-3-echo'],
      content: [
        {
          type: 'text',
          content:
            'The `>` symbol redirects output to a file instead of the terminal. Combined with echo, this creates files with content:',
        },
        {
          type: 'command',
          content: 'echo "My first note" > note.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content: 'This creates a new file called note.txt containing "My first note".',
        },
        {
          type: 'warning',
          content:
            '⚠️ The > operator OVERWRITES existing files! If note.txt already exists, its content will be replaced.',
        },
        {
          type: 'text',
          content: 'Watch out: running > repeatedly does NOT build a multi-line file - each > replaces everything. To add more lines, use the >> (append) operator you\'ll learn in the next lesson.',
        },
        {
          type: 'command',
          content: 'echo "Line 1" > myfile.txt; echo "Line 2" > myfile.txt; echo "Line 3" > myfile.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: '(myfile.txt now contains only "Line 3" - each > overwrites!)',
        },
      ],
      exercise: {
        title: 'Create a TODO List',
        objective: 'Create a file called todo.txt with the content "Buy groceries".',
        startingState: readingWritingFSState,
        startingDirectory: '/home/user',
        hints: [
          'Use echo with > redirect: \'echo "Buy groceries" > todo.txt\'',
          'Verify with "cat todo.txt"',
        ],
        expectedCommands: ['echo "Buy groceries" > todo.txt', 'echo Buy groceries > todo.txt'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const node = ctx.filesystem.getNodeOrNull('/home/user/todo.txt');
          if (node && node.type === 'file') {
            const content = node.content || '';
            if (content.includes('Buy groceries')) {
              return success('Excellent! You created a file with content using echo.');
            }
            return failure(
              'You created todo.txt, but the content isn\'t quite right.',
              'Make sure to use \'echo "Buy groceries" > todo.txt\''
            );
          }
          return failure(
            'Create a file called todo.txt with "Buy groceries" inside.',
            'Type \'echo "Buy groceries" > todo.txt\''
          );
        },
      },
    },
    // Lesson 3.5: echo >>
    {
      id: 'lesson-3-5-echo-append',
      title: 'Appending to Files with echo >>',
      description: 'Learn to add content to existing files using append redirects.',
      difficulty: 'beginner',
      estimatedTime: 8,
      moduleId: 'module-3-reading-writing',
      order: 5,
      prerequisites: ['lesson-3-4-echo-redirect'],
      content: [
        {
          type: 'text',
          content:
            'The `>>` operator appends output to a file instead of overwriting. This adds content to the end of the file:',
        },
        {
          type: 'command',
          content: 'echo "First item" > list.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'command',
          content: 'echo "Second item" >> list.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'command',
          content: 'echo "Third item" >> list.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'command',
          content: 'cat list.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'output',
          content: `First item
Second item
Third item`,
        },
        {
          type: 'tip',
          content:
            'Use > to create or overwrite a file, and >> to add to an existing file. This is a crucial distinction!',
        },
      ],
      exercise: {
        title: 'Build a TODO List',
        objective:
          'Create todo.txt with "Buy groceries", then append "Walk the dog" and "Read a book" to it.',
        startingState: readingWritingFSState,
        startingDirectory: '/home/user',
        hints: [
          'Create with: \'echo "Buy groceries" > todo.txt\'',
          'Append with: \'echo "Walk the dog" >> todo.txt\'',
          'Append again: \'echo "Read a book" >> todo.txt\'',
          'Verify with "cat todo.txt"',
        ],
        expectedCommands: ['echo "Buy groceries" > todo.txt', 'echo "Walk the dog" >> todo.txt'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const node = ctx.filesystem.getNodeOrNull('/home/user/todo.txt');
          if (node && node.type === 'file') {
            const content = node.content || '';
            const hasGroceries = content.includes('Buy groceries');
            const hasDog = content.includes('Walk the dog');
            const hasBook = content.includes('Read a book');

            if (hasGroceries && hasDog && hasBook) {
              return success(
                'Perfect! You created a file and appended multiple items to it.'
              );
            }

            if (hasGroceries && hasDog && !hasBook) {
              return failure(
                'Good progress! You have 2 items. Add the third one.',
                'Type \'echo "Read a book" >> todo.txt\'',
                66
              );
            }

            if (hasGroceries && !hasDog) {
              return failure(
                'You created the file with the first item. Now append the second.',
                'Type \'echo "Walk the dog" >> todo.txt\'',
                33
              );
            }
          }

          return failure(
            'Create todo.txt with "Buy groceries", then append "Walk the dog" and "Read a book".',
            'Start with \'echo "Buy groceries" > todo.txt\''
          );
        },
      },
    },
  ],
};

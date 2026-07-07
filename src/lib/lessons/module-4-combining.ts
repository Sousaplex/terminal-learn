/**
 * Module 4: Combining Commands (Real-world scenarios)
 *
 * Apply your knowledge in real-world scenarios. Combine multiple commands to accomplish practical tasks.
 */

import type {
  LessonModule,
  FileSystemState,
  ValidationContext,
  ValidationResult,
} from '../../types';

import { success, failure } from './utils';

export const combiningCommandsFSState: FileSystemState = {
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
                    name: 'file1.txt',
                    type: 'file',
                    content: 'Downloaded file 1',
                    permissions: '-rw-r--r--',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 17,
                  },
                  {
                    name: 'file2.txt',
                    type: 'file',
                    content: 'Downloaded file 2',
                    permissions: '-rw-r--r--',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 17,
                  },
                  {
                    name: 'image.png',
                    type: 'file',
                    content: 'PNG image data',
                    permissions: '-rw-r--r--',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 1024,
                  },
                  {
                    name: 'duplicate.txt',
                    type: 'file',
                    content: '',
                    permissions: '-rw-r--r--',
                    owner: 'user',
                    group: 'user',
                    createdAt: new Date('2024-01-01'),
                    modifiedAt: new Date('2024-01-01'),
                    size: 0,
                  },
                ],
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
                content: `Jan 15 10:00:01 server systemd[1]: Started System Logging Service
Jan 15 10:05:23 server sshd[1234]: Accepted password for user from 192.168.1.100
Jan 15 10:10:45 server kernel: [    0.000000] Linux version 5.15.0
Jan 15 10:15:12 server CRON[5678]: (root) CMD (cd / && run-parts --report /etc/cron.hourly)`,
                permissions: '-rw-r--r--',
                owner: 'root',
                group: 'root',
                createdAt: new Date('2024-01-01'),
                modifiedAt: new Date('2024-01-01'),
                size: 256,
              },
            ],
          },
        ],
      },
    ],
  },
  cwd: '/home/user',
};

export const combiningCommandsModule: LessonModule = {
  id: 'module-4-combining-commands',
  title: 'Combining Commands',
  description:
    'Apply your knowledge in real-world scenarios. Combine multiple commands to accomplish practical tasks.',
  difficulty: 'intermediate',
  icon: 'workflow',
  lessons: [
    // Lesson 4.1: Setting up a project
    {
      id: 'lesson-4-1-project-setup',
      title: 'Setting Up a Project',
      description: 'Create a complete project structure with folders, readme, and template files.',
      difficulty: 'intermediate',
      estimatedTime: 10,
      moduleId: 'module-4-combining-commands',
      order: 1,
      prerequisites: ['lesson-2-2-mkdir', 'lesson-3-4-echo-redirect'],
      content: [
        {
          type: 'text',
          content:
            "Let's put it all together! In this exercise, you'll create a complete project structure - something you'll do often as a developer.",
        },
        {
          type: 'text',
          content: 'We\'ll create:\n• A myproject directory\n• src and docs subdirectories\n• A README.md file with project info\n• Copy a template file into the project',
        },
        {
          type: 'command',
          content: 'mkdir -p myproject/src myproject/docs; echo "# My Project" > myproject/README.md; echo "" >> myproject/README.md; echo "This is my awesome project." >> myproject/README.md',
          metadata: { language: 'bash' },
        },
        {
          type: 'tip',
          content:
            'This combines mkdir -p for nested directories, echo with > to create files, and >> to append content.',
        },
      ],
      exercise: {
        title: 'Create a Project Structure',
        objective:
          'Create a myproject directory with src and docs subdirectories, and a README.md file with "# My Project" as the first line.',
        startingState: combiningCommandsFSState,
        startingDirectory: '/home/user',
        hints: [
          'Use "mkdir -p myproject/src myproject/docs" to create the structure',
          'Create README with \'echo "# My Project" > myproject/README.md\'',
          'Verify with "ls -la myproject/"',
        ],
        expectedCommands: ['mkdir -p myproject/src', 'echo "# My Project" > myproject/README.md'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const hasProject = ctx.filesystem.getNodeOrNull('/home/user/myproject') !== null;
          const hasSrc = ctx.filesystem.getNodeOrNull('/home/user/myproject/src') !== null;
          const hasDocs = ctx.filesystem.getNodeOrNull('/home/user/myproject/docs') !== null;
          const readmeNode = ctx.filesystem.getNodeOrNull('/home/user/myproject/README.md');
          const hasReadme = readmeNode !== null && readmeNode.type === 'file';
          const readmeContent = hasReadme && readmeNode ? readmeNode.content || '' : '';
          const hasCorrectContent = readmeContent.includes('# My Project');

          if (hasProject && hasSrc && hasDocs && hasReadme && hasCorrectContent) {
            return success(
              'Excellent! You created a complete project structure with directories and a README file.'
            );
          }

          let progress = 0;
          if (hasProject) progress += 25;
          if (hasSrc) progress += 20;
          if (hasDocs) progress += 20;
          if (hasReadme) progress += 20;
          if (hasCorrectContent) progress += 15;

          if (!hasProject) {
            return failure(
              'Create the myproject directory first.',
              'Type "mkdir myproject"',
              progress
            );
          }

          if (!hasSrc || !hasDocs) {
            return failure(
              'You have the myproject directory. Now create the src and docs subdirectories.',
              'Type "mkdir myproject/src myproject/docs"',
              progress
            );
          }

          if (!hasReadme) {
            return failure(
              'Directories are ready! Now create the README.md file.',
              'Type \'echo "# My Project" > myproject/README.md\'',
              progress
            );
          }

          return failure(
            'README exists but the content doesn\'t match. Make sure it includes "# My Project".',
            'Check your echo command',
            progress
          );
        },
      },
    },
    // Lesson 4.2: Organizing downloads
    {
      id: 'lesson-4-2-organize-downloads',
      title: 'Organizing Downloads',
      description: 'Organize files in the Downloads folder by creating subdirectories and moving files.',
      difficulty: 'intermediate',
      estimatedTime: 12,
      moduleId: 'module-4-combining-commands',
      order: 2,
      prerequisites: ['lesson-4-1-project-setup'],
      content: [
        {
          type: 'text',
          content:
            'Downloads folders often become messy. Let\'s organize files by type using the commands we\'ve learned.',
        },
        {
          type: 'text',
          content: 'We\'ll:\n• Create Documents and Images folders\n• Move text files to Documents\n• Move image files to Images\n• Remove the empty duplicate.txt file',
        },
        {
          type: 'command',
          content: 'cd Downloads; mkdir Documents Images; mv *.txt Documents/; mv *.png Images/; rm duplicate.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'tip',
          content:
            'The * is a wildcard that matches any characters. *.txt matches all files ending with .txt.',
        },
      ],
      exercise: {
        title: 'Organize Your Downloads',
        objective:
          'In the Downloads folder, create Documents and Images subdirectories, move the .txt files to Documents, and delete duplicate.txt.',
        startingState: combiningCommandsFSState,
        startingDirectory: '/home/user/Downloads',
        hints: [
          'Create directories: "mkdir Documents Images"',
          'Move text files: "mv *.txt Documents/"',
          'Move image: "mv *.png Images/"',
          'Delete duplicate: "rm duplicate.txt"',
        ],
        expectedCommands: ['mkdir Documents', 'mv *.txt Documents/', 'rm duplicate.txt'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const downloadsPath = '/home/user/Downloads';
          const hasDocuments = ctx.filesystem.getNodeOrNull(`${downloadsPath}/Documents`) !== null;
          const hasImages = ctx.filesystem.getNodeOrNull(`${downloadsPath}/Images`) !== null;
          const hasFile1InDocs =
            ctx.filesystem.getNodeOrNull(`${downloadsPath}/Documents/file1.txt`) !== null;
          const hasFile2InDocs =
            ctx.filesystem.getNodeOrNull(`${downloadsPath}/Documents/file2.txt`) !== null;
          const hasImageInImages =
            ctx.filesystem.getNodeOrNull(`${downloadsPath}/Images/image.png`) !== null;
          const hasDuplicate = ctx.filesystem.getNodeOrNull(`${downloadsPath}/duplicate.txt`) !== null;

          const checks = [hasDocuments, hasImages, hasFile1InDocs, hasFile2InDocs, hasImageInImages, !hasDuplicate];
          const passedChecks = checks.filter(Boolean).length;
          const progress = (passedChecks / checks.length) * 100;

          if (passedChecks === checks.length) {
            return success(
              'Perfect! You organized the Downloads folder by creating directories, moving files, and cleaning up.'
            );
          }

          if (!hasDocuments || !hasImages) {
            return failure(
              'Create the Documents and Images directories first.',
              'Type "mkdir Documents Images"',
              progress
            );
          }

          if (!hasFile1InDocs || !hasFile2InDocs) {
            return failure(
              'Directories exist. Now move the text files to Documents.',
              'Type "mv *.txt Documents/"',
              progress
            );
          }

          if (hasDuplicate) {
            return failure(
              'Almost done! Just delete the duplicate.txt file.',
              'Type "rm duplicate.txt"',
              progress
            );
          }

          return failure('Complete the organization tasks.', 'Follow the steps one by one', progress);
        },
      },
    },
    // Lesson 4.3: Log analysis
    {
      id: 'lesson-4-3-log-analysis',
      title: 'Log Analysis',
      description: 'Navigate to system logs, view their contents, and create analysis notes.',
      difficulty: 'intermediate',
      estimatedTime: 10,
      moduleId: 'module-4-combining-commands',
      order: 3,
      prerequisites: ['lesson-4-2-organize-downloads'],
      content: [
        {
          type: 'text',
          content:
            'System administrators often need to check log files. Let\'s practice navigating to system logs and creating analysis notes.',
        },
        {
          type: 'command',
          content: 'cd /var/log; cat syslog; echo "Analysis: System started successfully" > analysis.txt',
          metadata: { language: 'bash' },
        },
        {
          type: 'text',
          content:
            'This navigates to /var/log (where system logs are stored), views the syslog, and creates an analysis file with notes.',
        },
        {
          type: 'tip',
          content:
            '/var/log is a standard location for system logs on Linux systems. Different services write to different log files here.',
        },
      ],
      exercise: {
        title: 'Analyze System Logs',
        objective:
          'Navigate to /var/log, view the syslog file, and create an analysis.txt file with your notes.',
        startingState: combiningCommandsFSState,
        startingDirectory: '/home/user',
        hints: [
          'Navigate: "cd /var/log"',
          'View logs: "cat syslog"',
          'Create analysis: \'echo "Log analysis notes" > analysis.txt\'',
        ],
        expectedCommands: ['cd /var/log', 'cat syslog', 'echo "Log analysis" > analysis.txt'],
        validate: (ctx: ValidationContext): ValidationResult => {
          const cwd = ctx.filesystem.cwd;
          const hasAnalysis = ctx.filesystem.getNodeOrNull('/var/log/analysis.txt') !== null;

          if (cwd === '/var/log' && hasAnalysis) {
            return success(
              'Excellent! You navigated to the system logs and created analysis notes.'
            );
          }

          if (cwd === '/var/log' && !hasAnalysis) {
            return failure(
              "You're in the right place (/var/log). Now create the analysis.txt file.",
              'Type \'echo "Log analysis notes" > analysis.txt\'',
              50
            );
          }

          if (hasAnalysis && cwd !== '/var/log') {
            return failure(
              'You created the analysis file, but you\'re not in /var/log. Navigate there.',
              'Type "cd /var/log"',
              50
            );
          }

          return failure(
            'Navigate to /var/log and create an analysis.txt file there.',
            'Type "cd /var/log"'
          );
        },
      },
    },
    // Lesson 4.4: File cleanup
    {
      id: 'lesson-4-4-file-cleanup',
      title: 'File Cleanup Challenge',
      description: 'Find and remove empty files, organize files by extension.',
      difficulty: 'intermediate',
      estimatedTime: 12,
      moduleId: 'module-4-combining-commands',
      order: 4,
      prerequisites: ['lesson-4-3-log-analysis'],
      content: [
        {
          type: 'text',
          content:
            'Time for a cleanup challenge! We\'ll find empty files, organize files by type, and tidy up the filesystem.',
        },
        {
          type: 'text',
          content: "We'll:\n• Find and remove empty files\n• Create organized directories\n• Move files to appropriate locations\n• Verify our cleanup",
        },
        {
          type: 'command',
          content: 'cd /home/user/Downloads; ls -la; rm duplicate.txt; mkdir -p organized/text organized/images; mv *.txt organized/text/; mv *.png organized/images/; ls -la organized/',
          metadata: { language: 'bash' },
        },
        {
          type: 'tip',
          content:
            'Empty files can be identified with ls -la (they show size 0). Regular cleanup keeps your filesystem organized!',
        },
      ],
      exercise: {
        title: 'Cleanup Challenge',
        objective:
          'In /home/user/Downloads, remove duplicate.txt, create organized/text and organized/images directories, and move files to their appropriate folders.',
        startingState: combiningCommandsFSState,
        startingDirectory: '/home/user/Downloads',
        hints: [
          'Remove empty file: "rm duplicate.txt"',
          'Create structure: "mkdir -p organized/text organized/images"',
          'Move files: "mv *.txt organized/text/" and "mv *.png organized/images/"',
          'Verify: "ls -R organized/"',
        ],
        expectedCommands: [
          'rm duplicate.txt',
          'mkdir -p organized/text',
          'mv *.txt organized/text/',
        ],
        validate: (ctx: ValidationContext): ValidationResult => {
          const basePath = '/home/user/Downloads';
          const duplicateGone = ctx.filesystem.getNodeOrNull(`${basePath}/duplicate.txt`) === null;
          const hasOrganized = ctx.filesystem.getNodeOrNull(`${basePath}/organized`) !== null;
          const hasTextDir = ctx.filesystem.getNodeOrNull(`${basePath}/organized/text`) !== null;
          const hasImagesDir = ctx.filesystem.getNodeOrNull(`${basePath}/organized/images`) !== null;

          // Check if files were moved from Downloads root
          const file1Moved = ctx.filesystem.getNodeOrNull(`${basePath}/file1.txt`) === null;
          const file2Moved = ctx.filesystem.getNodeOrNull(`${basePath}/file2.txt`) === null;
          const pngMoved = ctx.filesystem.getNodeOrNull(`${basePath}/image.png`) === null;
          
          // Verify files are in the correct destination directories
          const file1InText = ctx.filesystem.getNodeOrNull(`${basePath}/organized/text/file1.txt`) !== null;
          const file2InText = ctx.filesystem.getNodeOrNull(`${basePath}/organized/text/file2.txt`) !== null;
          const pngInImages = ctx.filesystem.getNodeOrNull(`${basePath}/organized/images/image.png`) !== null;

          const checks = [
            duplicateGone,
            hasOrganized,
            hasTextDir,
            hasImagesDir,
            file1Moved,
            file2Moved,
            pngMoved,
            file1InText,
            file2InText,
            pngInImages,
          ];
          const passed = checks.filter(Boolean).length;
          const progress = (passed / checks.length) * 100;

          if (passed === checks.length) {
            return success(
              'Outstanding! You completed a comprehensive file cleanup and organization task.'
            );
          }

          if (!duplicateGone) {
            return failure(
              'First, remove the empty duplicate.txt file.',
              'Type "rm duplicate.txt"',
              progress
            );
          }

          if (!hasOrganized || !hasTextDir || !hasImagesDir) {
            return failure(
              'Create the organized directory structure with text and images subdirectories.',
              'Type "mkdir -p organized/text organized/images"',
              progress
            );
          }

          return failure(
            'Directories are ready. Now move the files to their appropriate folders.',
            'Use "mv *.txt organized/text/" and "mv *.png organized/images/"',
            progress
          );
        },
      },
    },
  ],
};

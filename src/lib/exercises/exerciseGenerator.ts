/**
 * Random Exercise Generator
 * 
 * Generates random terminal exercises and grades user performance.
 * Each exercise builds on concepts from previous lessons.
 */

import type { FileSystem } from '../filesystem/FileSystem';

// =============================================================================
// Exercise Types
// =============================================================================

export type ExerciseDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface Exercise {
  id: string;
  title: string;
  description: string;
  difficulty: ExerciseDifficulty;
  tasks: Task[];
  hints: string[];
  timeLimit?: number; // in seconds
}

export interface Task {
  id: string;
  description: string;
  validate: (context: TaskValidationContext) => TaskResult;
  points: number;
}

export interface TaskValidationContext {
  commandHistory: string[];
  filesystem: FileSystem;
  currentPath: string;
  lastCommand: string;
}

export interface TaskResult {
  passed: boolean;
  message: string;
}

export interface ExerciseResult {
  exerciseId: string;
  passed: boolean;
  score: number;
  maxScore: number;
  tasksCompleted: number;
  totalTasks: number;
  timeTaken: number; // in seconds
  feedback: string[];
  taskResults: TaskResult[]; // Individual task results for tracking
}

// =============================================================================
// Task Validators
// =============================================================================

const createTaskValidator = (
  checkFn: (ctx: TaskValidationContext) => { passed: boolean; message: string }
): Task['validate'] => {
  return (context) => checkFn(context);
};

// Navigation task validators
const navigatedToPath = (targetPath: string) => createTaskValidator((ctx) => {
  const normalizedTarget = targetPath.replace(/\/+$/, '') || '/';
  const normalizedCurrent = ctx.currentPath.replace(/\/+$/, '') || '/';
  const passed = normalizedCurrent === normalizedTarget;
  return {
    passed,
    message: passed 
      ? `✓ Task completed: Successfully navigated to ${targetPath}` 
      : `✗ Task not complete: Current directory is ${ctx.currentPath}, expected ${targetPath}`,
  };
});

// Escape special regex characters in a string
const escapeRegex = (str: string): string => {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// Check if user used a cd command with specific argument (e.g., "cd Documents")
const usedCdCommand = (dirArg: string) => createTaskValidator((ctx) => {
  // Check if user ran cd with the expected argument
  const used = ctx.commandHistory.some(cmd => {
    const trimmed = cmd.trim();
    // Match "cd dirName" or "cd dirName/" (with optional trailing slash)
    const escapedDirArg = escapeRegex(dirArg);
    const pattern = new RegExp(`^cd\\s+${escapedDirArg}/?$`);
    return pattern.test(trimmed);
  });
  return {
    passed: used,
    message: used 
      ? `✓ Task completed: Used "cd ${dirArg}" to navigate` 
      : `✗ Task not complete: Use "cd ${dirArg}" to navigate`,
  };
});

const createdFile = (filename: string) => createTaskValidator((ctx) => {
  // Check in home directory where user typically creates files
  const path = `/home/user/${filename}`.replace(/\/+/g, '/');
  const exists = ctx.filesystem.exists(path);
  return {
    passed: exists,
    message: exists 
      ? `✓ Task completed: Created file "${filename}"` 
      : `✗ Task not complete: File "${filename}" not found in home`,
  };
});

const createdDirectory = (dirname: string) => createTaskValidator((ctx) => {
  // Check in home directory where user typically creates directories
  const path = `/home/user/${dirname}`.replace(/\/+/g, '/');
  try {
    const node = ctx.filesystem.getNodeOrNull(path);
    const passed = node?.type === 'directory';
    return {
      passed,
      message: passed 
        ? `✓ Task completed: Created directory "${dirname}"` 
        : `✗ Task not complete: Directory "${dirname}" not found in home`,
    };
  } catch {
    return {
      passed: false,
      message: `✗ Task not complete: Directory "${dirname}" not found in home`,
    };
  }
});

const usedCommand = (command: string) => createTaskValidator((ctx) => {
  const used = ctx.commandHistory.some(cmd => cmd.trim().startsWith(command));
  return {
    passed: used,
    message: used 
      ? `✓ Task completed: Used command "${command}"` 
      : `✗ Task not complete: Command "${command}" not used yet`,
  };
});

const fileContains = (filename: string, content: string) => createTaskValidator((ctx) => {
  // Check in home directory where user typically creates files
  const path = `/home/user/${filename}`.replace(/\/+/g, '/');
  try {
    const fileContent = ctx.filesystem.readFile(path) ?? '';
    // An empty required string means "the file must have some content" — not
    // "anything passes" (String.includes('') is always true).
    const passed = content === ''
      ? fileContent.trim().length > 0
      : fileContent.includes(content);
    return {
      passed,
      message: passed 
        ? `✓ Task completed: File "${filename}" contains required content` 
        : `✗ Task not complete: File "${filename}" missing required content`,
    };
  } catch {
    return {
      passed: false,
      message: `✗ Task not complete: Could not read file "${filename}"`,
    };
  }
});

// Combined validator: file has content AND echo command was used
const fileHasContentWithEcho = (filename: string) => createTaskValidator((ctx) => {
  const usedEcho = ctx.commandHistory.some(cmd => cmd.trim().startsWith('echo'));
  if (!usedEcho) {
    return {
      passed: false,
      message: `✗ Task not complete: Use echo command to add content`,
    };
  }
  
  // Check in home directory where user typically creates files
  const path = `/home/user/${filename}`.replace(/\/+/g, '/');
  try {
    const fileContent = ctx.filesystem.readFile(path);
    const hasContent = !!(fileContent && fileContent.length > 0);
    return {
      passed: hasContent,
      message: hasContent 
        ? `✓ Task completed: File "${filename}" has content added with echo` 
        : `✗ Task not complete: File "${filename}" is empty - add content with echo`,
    };
  } catch {
    return {
      passed: false,
      message: `✗ Task not complete: Could not read file "${filename}"`,
    };
  }
});

// Unused validators for future exercises
/*
const copiedFile = (source: string, dest: string) => createTaskValidator((ctx) => {
  try {
    const destPath = `${ctx.currentPath}/${dest}`.replace(/\/+/g, '/');
    const exists = ctx.filesystem.exists(destPath);
    return {
      passed: exists,
      message: exists 
        ? `✓ Copied ${source} to ${dest}` 
        : `✗ Destination file not found: ${dest}`,
    };
  } catch {
    return {
      passed: false,
      message: `✗ Failed to verify copy operation`,
    };
  }
});

const movedFile = (source: string, dest: string) => createTaskValidator((ctx) => {
  try {
    const destPath = `${ctx.currentPath}/${dest}`.replace(/\/+/g, '/');
    const destExists = ctx.filesystem.exists(destPath);
    return {
      passed: destExists,
      message: destExists 
        ? `✓ Moved ${source} to ${dest}` 
        : `✗ File not found at destination: ${dest}`,
    };
  } catch {
    return {
      passed: false,
      message: `✗ Failed to verify move operation`,
    };
  }
});

*/

// =============================================================================
// Exercise Templates
// =============================================================================

const exerciseTemplates: Omit<Exercise, 'id'>[] = [
  // Beginner exercises
  {
    title: 'Basic Navigation',
    description: 'Navigate through the filesystem using basic commands.',
    difficulty: 'beginner',
    tasks: [
      {
        id: 'nav-1',
        description: 'Check your current location with pwd',
        validate: usedCommand('pwd'),
        points: 10,
      },
      {
        id: 'nav-2',
        description: 'List the contents of current directory',
        validate: usedCommand('ls'),
        points: 10,
      },
      {
        id: 'nav-3',
        description: 'Navigate to the Documents folder',
        validate: usedCdCommand('Documents'),
        points: 20,
      },
      {
        id: 'nav-4',
        description: 'Go back to the parent directory with cd ..',
        validate: usedCommand('cd ..'),
        points: 20,
      },
    ],
    hints: [
      'Use pwd to see where you are',
      'Use ls to list files',
      'Use cd Documents to navigate',
      'Use cd .. to go back',
    ],
    timeLimit: 120,
  },
  
  {
    title: 'Create Your First Files',
    description: 'Create files and directories in the filesystem.',
    difficulty: 'beginner',
    tasks: [
      {
        id: 'create-1',
        description: 'Create a directory called "myproject"',
        validate: createdDirectory('myproject'),
        points: 20,
      },
      {
        id: 'create-2',
        description: 'Navigate into the myproject directory',
        validate: navigatedToPath('/home/user/myproject'),
        points: 15,
      },
      {
        id: 'create-3',
        description: 'Create a file called "readme.txt"',
        validate: createdFile('readme.txt'),
        points: 20,
      },
      {
        id: 'create-4',
        description: 'Add content to readme.txt using echo',
        validate: fileHasContentWithEcho('readme.txt'),
        points: 25,
      },
    ],
    hints: [
      'Use mkdir myproject to create a directory',
      'Use cd myproject to enter it',
      'Use touch readme.txt to create a file',
      'Use echo "content" > readme.txt to add content',
    ],
    timeLimit: 180,
  },
  
  // Intermediate exercises
  {
    title: 'Project Setup',
    description: 'Set up a complete project structure with multiple directories and files.',
    difficulty: 'intermediate',
    tasks: [
      {
        id: 'proj-1',
        description: 'Create a project directory structure: project/src/components',
        validate: createTaskValidator((ctx) => {
          const hasProject = ctx.filesystem.exists('/home/user/project');
          const hasSrc = ctx.filesystem.exists('/home/user/project/src');
          const hasComponents = ctx.filesystem.exists('/home/user/project/src/components');
          const passed = hasProject && hasSrc && hasComponents;
          return {
            passed,
            message: passed 
              ? '✓ Created project/src/components structure' 
              : '✗ Project structure incomplete',
          };
        }),
        points: 25,
      },
      {
        id: 'proj-2',
        description: 'Create an index.html file in the project directory',
        validate: createTaskValidator((ctx) => {
          const exists = ctx.filesystem.exists('/home/user/project/index.html');
          return {
            passed: exists,
            message: exists ? '✓ Created index.html' : '✗ index.html not found',
          };
        }),
        points: 20,
      },
      {
        id: 'proj-3',
        description: 'Create a main.js file in the src directory',
        validate: createTaskValidator((ctx) => {
          const exists = ctx.filesystem.exists('/home/user/project/src/main.js');
          return {
            passed: exists,
            message: exists ? '✓ Created src/main.js' : '✗ main.js not found',
          };
        }),
        points: 20,
      },
      {
        id: 'proj-4',
        description: 'Copy index.html to create a backup called index.html.bak',
        validate: createTaskValidator((ctx) => {
          const exists = ctx.filesystem.exists('/home/user/project/index.html.bak');
          return {
            passed: exists,
            message: exists ? '✓ Created backup of index.html' : '✗ Backup not found',
          };
        }),
        points: 15,
      },
    ],
    hints: [
      'Use mkdir -p project/src/components to create nested directories',
      'Use touch to create empty files',
      'Use cp to copy files',
    ],
    timeLimit: 240,
  },
  
  {
    title: 'File Organization',
    description: 'Organize messy files into proper directories.',
    difficulty: 'intermediate',
    tasks: [
      {
        id: 'org-1',
        description: 'Create an "images" directory',
        validate: createdDirectory('images'),
        points: 15,
      },
      {
        id: 'org-2',
        description: 'Create a "documents" directory',
        validate: createdDirectory('documents'),
        points: 15,
      },
      {
        id: 'org-3',
        description: 'Create a "scripts" directory',
        validate: createdDirectory('scripts'),
        points: 15,
      },
      {
        id: 'org-4',
        description: 'Move all .txt files to documents folder',
        validate: usedCommand('mv'),
        points: 25,
      },
      {
        id: 'org-5',
        description: 'Remove any files named temp or tmp',
        validate: usedCommand('rm'),
        points: 20,
      },
    ],
    hints: [
      'Create directories first with mkdir',
      'Use mv *.txt documents/ to move all text files',
      'Use rm temp tmp to remove temporary files',
    ],
    timeLimit: 300,
  },
  
  // Advanced exercises
  {
    title: 'Log Analysis',
    description: 'Navigate to system logs and extract information.',
    difficulty: 'advanced',
    tasks: [
      {
        id: 'log-1',
        description: 'Navigate to /var/log',
        validate: navigatedToPath('/var/log'),
        points: 15,
      },
      {
        id: 'log-2',
        description: 'View the contents of syslog using cat',
        validate: usedCommand('cat'),
        points: 20,
      },
      {
        id: 'log-3',
        description: 'Create a summary file in your home directory',
        validate: createTaskValidator((ctx) => {
          const exists = ctx.filesystem.exists('/home/user/analysis.txt');
          return {
            passed: exists,
            message: exists ? '✓ Created analysis.txt' : '✗ analysis.txt not found',
          };
        }),
        points: 25,
      },
      {
        id: 'log-4',
        description: 'Add notes about the log contents to analysis.txt',
        validate: fileContains('analysis.txt', ''),
        points: 20,
      },
      {
        id: 'log-5',
        description: 'Navigate back to your home directory',
        validate: navigatedToPath('/home/user'),
        points: 10,
      },
    ],
    hints: [
      'Navigate to /var/log using absolute path',
      'Use cat to view file contents',
      'Use echo with > to create and write to files',
    ],
    timeLimit: 360,
  },
  
  {
    title: 'Package Installation Challenge',
    description: 'Use npm to initialize a project and install dependencies.',
    difficulty: 'advanced',
    tasks: [
      {
        id: 'pkg-1',
        description: 'Initialize a new npm project with npm init -y',
        validate: usedCommand('npm init'),
        points: 25,
      },
      {
        id: 'pkg-2',
        description: 'Install a package (any package)',
        validate: usedCommand('npm install'),
        points: 30,
      },
      {
        id: 'pkg-3',
        description: 'Check if package.json was created',
        validate: createTaskValidator((ctx) => {
          const exists = ctx.filesystem.exists(`${ctx.currentPath}/package.json`.replace(/\/+/g, '/'));
          return {
            passed: exists,
            message: exists ? '✓ package.json created' : '✗ package.json not found',
          };
        }),
        points: 25,
      },
      {
        id: 'pkg-4',
        description: 'Run npm list to see installed packages',
        validate: usedCommand('npm list'),
        points: 20,
      },
    ],
    hints: [
      'Use npm init -y to quickly create a project',
      'Use npm install <package> to install',
      'Use npm list to verify installations',
    ],
    timeLimit: 300,
  },
];

// =============================================================================
// Exercise Generator
// =============================================================================

export class ExerciseGenerator {
  private usedExercises: Set<string> = new Set();
  private currentDifficulty: ExerciseDifficulty = 'beginner';
  private instanceCounter = 0;

  constructor() {
    this.reset();
  }

  reset(): void {
    this.usedExercises.clear();
    this.currentDifficulty = 'beginner';
  }

  /**
   * Generate a random exercise based on difficulty
   */
  generateExercise(difficulty?: ExerciseDifficulty): Exercise {
    const targetDifficulty = difficulty || this.currentDifficulty;

    // Prefer templates of the target difficulty that haven't been used recently.
    const withIndex = exerciseTemplates.map((tpl, index) => ({ tpl, index }));
    let unused = withIndex.filter(({ index }) => !this.usedExercises.has(`ex-${index}`));

    // Narrow to the target difficulty; if every template of that difficulty has
    // been used, recycle just that difficulty's templates (not all of them).
    const difficultyKey = (e: { tpl: Omit<Exercise, 'id'> }) => e.tpl.difficulty === targetDifficulty;
    let pool = unused.filter(difficultyKey);
    if (pool.length === 0) {
      // Reset the "used" set for this difficulty and try again.
      for (const { index } of withIndex.filter(difficultyKey)) {
        this.usedExercises.delete(`ex-${index}`);
      }
      unused = withIndex.filter(({ index }) => !this.usedExercises.has(`ex-${index}`));
      pool = unused.filter(difficultyKey);
    }
    // Last-resort fallback (e.g. a difficulty with no templates): any unused.
    if (pool.length === 0) pool = unused.length > 0 ? unused : withIndex;

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    this.usedExercises.add(`ex-${chosen.index}`);

    // Give each generated instance a unique id, and namespace its task ids so
    // completion tracking never collides across exercises reusing task ids.
    const instanceId = `ex-${chosen.index}-${++this.instanceCounter}`;
    return {
      ...chosen.tpl,
      id: instanceId,
      tasks: chosen.tpl.tasks.map((t) => ({ ...t, id: `${instanceId}:${t.id}` })),
    };
  }

  /**
   * Generate a series of exercises as a challenge
   */
  generateChallenge(count: number = 3): Exercise[] {
    const exercises: Exercise[] = [];
    const difficulties: ExerciseDifficulty[] = ['beginner', 'intermediate', 'advanced'];
    
    for (let i = 0; i < count; i++) {
      const difficulty = difficulties[Math.min(i, difficulties.length - 1)];
      exercises.push(this.generateExercise(difficulty));
    }
    
    return exercises;
  }

  /**
   * Grade an exercise based on task completion
   * @param previouslyCompleted - Set of task IDs that were already completed (persistent)
   */
  gradeExercise(
    exercise: Exercise,
    context: TaskValidationContext,
    startTime: number,
    previouslyCompleted?: Set<string>
  ): ExerciseResult {
    const results: TaskResult[] = [];
    let score = 0;
    let completed = 0;

    for (const task of exercise.tasks) {
      // Check if already completed persistently
      const wasCompleted = previouslyCompleted?.has(task.id);
      
      // If already completed, keep it completed; otherwise validate
      let result: TaskResult;
      if (wasCompleted) {
        result = {
          passed: true,
          message: `✓ Task completed: ${task.description}`,
        };
      } else {
        result = task.validate(context);
      }
      
      results.push(result);
      
      if (result.passed) {
        score += task.points;
        completed++;
      }
    }

    const maxScore = exercise.tasks.reduce((sum, t) => sum + t.points, 0);
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    const passed = completed >= Math.ceil(exercise.tasks.length * 0.6); // 60% to pass

    const feedback = results.map(r => r.message);

    // Return with task results for persistent tracking
    if (passed) {
      const percentage = (score / maxScore) * 100;
      if (percentage >= 90) {
        feedback.push('🌟 Excellent! Perfect score!');
      } else if (percentage >= 75) {
        feedback.push('✨ Great job! You passed with a good score.');
      } else {
        feedback.push('✓ Passed! Review the missed tasks to improve.');
      }
    } else {
      feedback.push('✗ Did not pass. Practice the commands and try again!');
    }

    if (timeTaken > (exercise.timeLimit || 300)) {
      feedback.push('⏱️ Time limit exceeded. Try to work faster next time!');
    }

    return {
      exerciseId: exercise.id,
      passed,
      score,
      maxScore,
      tasksCompleted: completed,
      totalTasks: exercise.tasks.length,
      timeTaken,
      feedback,
      taskResults: results,
    };
  }

  /**
   * Get difficulty progress
   */
  progressDifficulty(): void {
    // Only advance through difficulties that actually have exercises defined.
    const order: ExerciseDifficulty[] = ['beginner', 'intermediate', 'advanced'];
    const currentIndex = order.indexOf(this.currentDifficulty);
    if (currentIndex >= 0 && currentIndex < order.length - 1) {
      this.currentDifficulty = order[currentIndex + 1];
    }
  }

  /**
   * Get current difficulty
   */
  getCurrentDifficulty(): ExerciseDifficulty {
    return this.currentDifficulty;
  }

  /**
   * Set difficulty manually
   */
  setDifficulty(difficulty: ExerciseDifficulty): void {
    this.currentDifficulty = difficulty;
  }
}

// Singleton instance
export const exerciseGenerator = new ExerciseGenerator();

// Export for convenience
export { exerciseGenerator as default };

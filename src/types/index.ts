/**
 * Terminal Learning App - Type Definitions
 * 
 * Core type definitions for the interactive terminal learning application.
 * Includes virtual filesystem, commands, lessons, and user progress types.
 */

// =============================================================================
// File System Types
// =============================================================================

/** Represents the type of a file system node */
export type FileNodeType = 'file' | 'directory';

/** Permission string in Unix format (e.g., 'drwxr-xr-x') */
export type PermissionString = string;

/**
 * Represents a file or directory node in the virtual filesystem
 */
export interface FileNode {
  /** Name of the file or directory */
  name: string;
  /** Type of the node - file or directory */
  type: FileNodeType;
  /** File content (undefined for directories) */
  content?: string;
  /** Child nodes (only for directories) */
  children?: FileNode[];
  /** Unix-style permission string (e.g., 'drwxr-xr-x') */
  permissions: PermissionString;
  /** Owner of the file */
  owner: string;
  /** Group of the file */
  group: string;
  /** Creation timestamp */
  createdAt: Date;
  /** Last modification timestamp */
  modifiedAt: Date;
  /** File size in bytes (0 for directories) */
  size: number;
}

/**
 * Path resolution result
 */
export interface PathResolution {
  /** Whether the path exists */
  exists: boolean;
  /** The resolved node if exists */
  node?: FileNode;
  /** The parent directory node */
  parent?: FileNode;
  /** The target name (last part of path) */
  targetName: string;
  /** Error message if path is invalid */
  error?: string;
}

/**
 * Interface for the virtual filesystem class
 * Manages all file system operations in memory
 */
export interface FileSystem {
  /** Root directory of the filesystem */
  readonly root: FileNode;
  /** Current working directory path */
  readonly cwd: string;
  
  /**
   * Get a node at the specified path
   * @param path - Absolute or relative path
   * @returns The FileNode or null if not found
   */
  getNode(path: string): FileNode | null;
  
  /**
   * Resolve a path to get detailed information
   * @param path - Absolute or relative path
   * @returns Path resolution result
   */
  resolvePath(path: string): PathResolution;
  
  /**
   * Create a new file
   * @param path - Path where file should be created
   * @param content - Initial file content (optional)
   * @returns The created FileNode or null if failed
   */
  createFile(path: string, content?: string): FileNode | null;
  
  /**
   * Create a new directory
   * @param path - Path where directory should be created
   * @returns The created FileNode or null if failed
   */
  createDirectory(path: string): FileNode | null;
  
  /**
   * Remove a file or directory
   * @param path - Path to remove
   * @param recursive - Whether to remove directories recursively
   * @returns True if successful
   */
  remove(path: string, recursive?: boolean): boolean;
  
  /**
   * Copy a file or directory
   * @param source - Source path
   * @param destination - Destination path
   * @returns True if successful
   */
  copy(source: string, destination: string): boolean;
  
  /**
   * Move/rename a file or directory
   * @param source - Source path
   * @param destination - Destination path
   * @returns True if successful
   */
  move(source: string, destination: string): boolean;
  
  /**
   * Read file content
   * @param path - Path to file
   * @returns File content or null if failed
   */
  readFile(path: string): string | null;
  
  /**
   * Write content to a file
   * @param path - Path to file
   * @param content - Content to write
   * @param append - Whether to append instead of overwrite
   * @returns True if successful
   */
  writeFile(path: string, content: string, append?: boolean): boolean;
  
  /**
   * List directory contents
   * @param path - Directory path
   * @returns Array of FileNodes or null if failed
   */
  listDirectory(path: string): FileNode[] | null;
  
  /**
   * Check if path exists
   * @param path - Path to check
   * @returns True if exists
   */
  exists(path: string): boolean;
  
  /**
   * Get the current working directory node
   * @returns Current directory FileNode
   */
  getCurrentDirectory(): FileNode;
  
  /**
   * Change current working directory
   * @param path - Path to change to
   * @returns True if successful
   */
  changeDirectory(path: string): boolean;
  
  /**
   * Get absolute path from relative path
   * @param path - Relative or absolute path
   * @returns Absolute path
   */
  getAbsolutePath(path: string): string;
  
  /**
   * Serialize filesystem to a serializable state
   * @returns Serializable filesystem state
   */
  serialize(): FileSystemState;
  
  /**
   * Deserialize and restore filesystem from state
   * @param state - Filesystem state
   */
  deserialize(state: FileSystemState): void;
}

/**
 * Serializable filesystem state for storage
 */
export interface FileSystemState {
  root: FileNode;
  cwd: string;
}

// =============================================================================
// Command Types
// =============================================================================

/** Exit code type (0 = success, non-zero = error) */
export type ExitCode = number;

/**
 * Result returned from command execution
 */
export interface CommandResult {
  /** Output string to display */
  output: string;
  /** Whether the result is an error */
  error?: boolean;
  /** Exit code (0 = success) */
  exitCode: ExitCode;
}

/**
 * Terminal environment passed to commands
 */
export interface Environment {
  /** Current working directory */
  cwd: string;
  /** Environment variables */
  variables: Record<string, string>;
  /** Current user */
  user: string;
  /** Hostname */
  hostname: string;
  /** Home directory path */
  home: string;
}

/**
 * Context passed to command execution
 */
export interface CommandContext {
  /** Virtual filesystem instance */
  filesystem: FileSystem;
  /** Environment state */
  environment: Environment;
  /** Raw input line */
  rawInput: string;
}

/**
 * Terminal command structure
 */
export interface Command {
  /** Command name (e.g., 'ls', 'cd') */
  name: string;
  /** Short description of what the command does */
  description: string;
  /** Usage syntax (e.g., 'ls [options] [directory]') */
  usage: string;
  /** Aliases for this command */
  aliases?: string[];
  /** Whether the command supports piping */
  supportsPipe?: boolean;
  /** Execute the command with args and context */
  execute: (args: string[], context: CommandContext) => CommandResult;
}

/**
 * Command registry for looking up commands
 */
export type CommandRegistry = Map<string, Command>;

// =============================================================================
// Terminal Display Types
// =============================================================================

/** Type of terminal line */
export type TerminalLineType = 'input' | 'output' | 'error' | 'system' | 'prompt';

/**
 * A single line in the terminal output
 */
export interface TerminalLine {
  /** Unique identifier for this line */
  id: string;
  /** Type of line */
  type: TerminalLineType;
  /** Content of the line */
  content: string;
  /** Timestamp when line was created */
  timestamp: Date;
  /** Whether this line should be styled as code */
  isCode?: boolean;
  /** Additional CSS class names */
  className?: string;
}

/**
 * Terminal history entry (for command history navigation)
 */
export interface HistoryEntry {
  /** Command string */
  command: string;
  /** Timestamp */
  timestamp: Date;
}

/**
 * Terminal configuration options
 */
export interface TerminalConfig {
  /** Maximum number of lines to keep in scrollback */
  maxScrollback: number;
  /** Enable command history */
  enableHistory: boolean;
  /** Enable tab completion */
  enableTabCompletion: boolean;
  /** Enable syntax highlighting */
  enableSyntaxHighlight: boolean;
  /** Prompt template string */
  promptTemplate: string;
}

// =============================================================================
// Lesson Types
// =============================================================================

/** Lesson difficulty level */
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

/** Type of lesson content */
export type LessonContentType = 'text' | 'code' | 'command' | 'output' | 'tip' | 'warning';

/**
 * Individual lesson content section
 */
export interface LessonContent {
  /** Type of content section */
  type: LessonContentType;
  /** Content text */
  content: string;
  /** Additional metadata (e.g., language for code blocks) */
  metadata?: Record<string, string>;
  /** Whether this is an optional section */
  optional?: boolean;
}

/**
 * Exercise validation context
 * Uses FileSystem class from lib/filesystem (imported via type reference)
 */
export interface ValidationContext {
  /** Last executed command */
  lastCommand: string;
  /** Current filesystem state */
  filesystem: import('../lib/filesystem/FileSystem').FileSystem;
  /** Previous filesystem state */
  previousFilesystem: import('../lib/filesystem/FileSystem').FileSystem;
  /** Command history */
  commandHistory: string[];
}

/**
 * Exercise validation result
 */
export interface ValidationResult {
  /** Whether the exercise is completed */
  success: boolean;
  /** Feedback message */
  message: string;
  /** Hint to show if not successful */
  hint?: string;
  /** Progress percentage (0-100) */
  progress?: number;
}

/**
 * Exercise structure for hands-on practice
 */
export interface Exercise {
  /** Exercise title */
  title: string;
  /** Detailed objective description */
  objective: string;
  /** Starting filesystem state */
  startingState: FileSystemState;
  /** Starting directory for exercise */
  startingDirectory: string;
  /** Validation function signature */
  validate: (context: ValidationContext) => ValidationResult;
  /** Hints for the exercise (progressive) */
  hints: string[];
  /** Expected commands (for reference) */
  expectedCommands?: string[];
  /** Maximum number of commands allowed (optional challenge) */
  maxCommands?: number;
}

/**
 * Lesson structure
 */
export interface Lesson {
  /** Unique lesson identifier */
  id: string;
  /** Lesson title */
  title: string;
  /** Short description */
  description: string;
  /** Difficulty level */
  difficulty: Difficulty;
  /** Estimated time in minutes */
  estimatedTime: number;
  /** Lesson content sections */
  content: LessonContent[];
  /** Practical exercise */
  exercise: Exercise;
  /** Prerequisites (lesson IDs that should be completed first) */
  prerequisites: string[];
  /** Module/category this lesson belongs to */
  moduleId: string;
  /** Order within module */
  order: number;
}

/**
 * Module/Category containing multiple lessons
 */
export interface LessonModule {
  /** Unique module identifier */
  id: string;
  /** Module title */
  title: string;
  /** Module description */
  description: string;
  /** Difficulty level */
  difficulty: Difficulty;
  /** Lessons in this module (in order) */
  lessons: Lesson[];
  /** Icon identifier */
  icon?: string;
}

// =============================================================================
// User Progress Types
// =============================================================================

/** Achievement/Badge earned by user */
export interface Achievement {
  /** Unique achievement ID */
  id: string;
  /** Achievement name */
  name: string;
  /** Achievement description */
  description: string;
  /** Icon identifier */
  icon: string;
  /** XP awarded */
  xpValue: number;
  /** When the achievement was earned */
  earnedAt: Date;
  /** Whether this is a hidden achievement */
  secret?: boolean;
}

/** Lesson completion record */
export interface LessonCompletion {
  /** Lesson ID */
  lessonId: string;
  /** When completed */
  completedAt: Date;
  /** Time spent in minutes */
  timeSpent: number;
  /** Number of attempts */
  attempts: number;
  /** Commands used */
  commandsUsed: string[];
}

/** Daily activity record for streak tracking */
export interface DailyActivity {
  /** Date string (YYYY-MM-DD) */
  date: string;
  /** Lessons completed this day */
  lessonsCompleted: number;
  /** XP earned this day */
  xpEarned: number;
  /** Time spent in minutes */
  timeSpent: number;
}

/**
 * User progress tracking
 */
export interface UserProgress {
  /** User identifier */
  userId: string;
  /** IDs of completed lessons */
  completedLessons: string[];
  /** Detailed lesson completion records */
  lessonRecords: LessonCompletion[];
  /** Earned achievements */
  achievements: Achievement[];
  /** Total experience points */
  xp: number;
  /** Current daily streak */
  streak: number;
  /** Last activity date (for streak calculation) */
  lastActivityDate: string;
  /** Daily activity history (last 30 days) */
  activityHistory: DailyActivity[];
  /** Current level (calculated from XP) */
  level: number;
  /** When progress was last updated */
  lastUpdated: Date;
}

/**
 * Serialized user progress for storage
 */
export interface UserProgressState {
  completedLessons: string[];
  lessonRecords: LessonCompletion[];
  achievements: Achievement[];
  xp: number;
  streak: number;
  lastActivityDate: string;
  activityHistory: DailyActivity[];
}

// =============================================================================
// Utility Types
// =============================================================================

/** Deep partial type for partial updates */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/** Nullable type */
export type Nullable<T> = T | null;

/** Optional type */
export type Optional<T> = T | undefined;

/** Function type for event handlers */
export type EventHandler<T = void> = (event: T) => void;

/** Async function type */
export type AsyncFunction<T = void, R = void> = (arg: T) => Promise<R>;

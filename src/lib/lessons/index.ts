/**
 * Terminal Learning App - Lesson Modules
 * 
 * This file exports all lesson modules for the terminal learning application.
 * Modules are organized from beginner to advanced difficulty.
 */

// =============================================================================
// Module Imports
// =============================================================================

export { 
  navigationModuleFSState, 
  navigationModule 
} from './module-1-navigation';

export { 
  fileManagementFSState, 
  fileManagementModule 
} from './module-2-file-management';

export { 
  readingWritingFSState, 
  readingWritingModule 
} from './module-3-reading-writing';

export { 
  combiningCommandsFSState, 
  combiningCommandsModule 
} from './module-4-combining';

export { 
  packageManagersFSState, 
  packageManagersModule 
} from './module-5-package-managers';

export { 
  shellEnvFSState, 
  shellEnvModule 
} from './module-6-shell-env';

// =============================================================================
// Utility Exports
// =============================================================================

export { success, failure, validatePrerequisites, DIFFICULTY_LEVELS } from './utils';

// =============================================================================
// Combined Modules Array (in learning order)
// =============================================================================

import { navigationModule } from './module-1-navigation';
import { fileManagementModule } from './module-2-file-management';
import { readingWritingModule } from './module-3-reading-writing';
import { combiningCommandsModule } from './module-4-combining';
import { packageManagersModule } from './module-5-package-managers';
import { shellEnvModule } from './module-6-shell-env';
import type { LessonModule } from '../../types';

/**
 * All lesson modules in progressive order of difficulty
 */
export const sampleModules: LessonModule[] = [
  navigationModule,       // Module 1: pwd, ls, cd, . and .., tab completion
  fileManagementModule,   // Module 2: touch, mkdir, cp, mv, rm
  readingWritingModule,   // Module 3: cat, echo, redirects
  combiningCommandsModule,// Module 4: Real-world scenarios
  packageManagersModule,  // Module 5: open, npm, brew
  shellEnvModule,         // Module 6: shell, env vars, scripts
];

/**
 * Default export for convenience
 */
export default sampleModules;

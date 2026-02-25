/**
 * Lesson Utilities - Shared validation helpers and utilities
 */

import type { ValidationResult } from '../../types';

export const success = (message: string, progress = 100): ValidationResult => ({
  success: true,
  message,
  progress,
});

export const failure = (message: string, hint: string, progress = 0): ValidationResult => ({
  success: false,
  message,
  hint,
  progress,
});

// Difficulty progression tracker
export const DIFFICULTY_LEVELS = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
} as const;

// Helper to ensure lessons build on each other
export function validatePrerequisites(
  completedLessons: string[],
  requiredLessons: string[]
): boolean {
  return requiredLessons.every(id => completedLessons.includes(id));
}

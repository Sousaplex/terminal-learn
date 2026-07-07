import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Play, CheckCircle, XCircle, Clock, Trophy, RotateCcw, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import { exerciseGenerator } from '../../lib/exercises';
import type { Exercise, ExerciseResult, TaskValidationContext } from '../../lib/exercises';
import type { FileSystem } from '../../lib/filesystem/FileSystem';
import type { TerminalLine } from '../../types';

interface ExercisePanelProps {
  filesystem: FileSystem;
  currentPath: string;
  commandHistory: string[];
  lastCommand: string;
  terminalLines: TerminalLine[];
  onExerciseComplete?: (result: ExerciseResult) => void;
  onResetTerminal?: () => void;
}

export const ExercisePanel: React.FC<ExercisePanelProps> = ({
  filesystem,
  currentPath,
  commandHistory,
  lastCommand,
  terminalLines,
  onExerciseComplete,
  onResetTerminal,
}) => {
  const [currentExercise, setCurrentExercise] = useState<Exercise | null>(null);
  const [exerciseResult, setExerciseResult] = useState<ExerciseResult | null>(null);
  const [startTime, setStartTime] = useState<number>(0);
  const [isActive, setIsActive] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [expandedTasks, setExpandedTasks] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [copied, setCopied] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  // Live elapsed-time counter while an exercise is active.
  useEffect(() => {
    if (!isActive || startTime === 0) return;
    setElapsed(Math.floor((Date.now() - startTime) / 1000));
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [isActive, startTime]);
  
  // Track completed task IDs persistently (once completed, stays completed)
  const [completedTaskIds, setCompletedTaskIds] = useState<Set<string>>(new Set());
  
  // Ref to prevent re-validation loops
  const isValidatingRef = useRef(false);
  
  // Use ref to always get latest currentPath for validation
  const currentPathRef = useRef(currentPath);
  useEffect(() => {
    currentPathRef.current = currentPath;
  }, [currentPath]);

  // Generate shareable state for AI help
  const generateShareableState = useCallback(() => {
    if (!currentExercise) return '';

    const lines: string[] = [];
    lines.push('═'.repeat(60));
    lines.push('TERMINAL LEARN - EXERCISE HELP REQUEST');
    lines.push('═'.repeat(60));
    lines.push('');
    
    // Exercise info
    lines.push(`📋 EXERCISE: ${currentExercise.title}`);
    lines.push(`📊 DIFFICULTY: ${currentExercise.difficulty}`);
    lines.push(`📝 DESCRIPTION: ${currentExercise.description}`);
    lines.push('');
    
    // Tasks - match feedback by index
    const taskFeedbacks = exerciseResult?.feedback.filter(f => 
      f.startsWith('✓ Task completed:') || f.startsWith('✗ Task not complete:')
    ) || [];
    lines.push('📌 TASKS TO COMPLETE:');
    currentExercise.tasks.forEach((task, i) => {
      const status = taskFeedbacks[i];
      const isDone = status?.startsWith('✓ Task completed');
      lines.push(`  ${i + 1}. ${isDone ? '✅' : '⬜'} ${task.description} (${task.points} pts)`);
    });
    lines.push('');
    
    // Current state
    lines.push('💻 CURRENT STATE:');
    lines.push(`  Current Directory: ${currentPath}`);
    lines.push(`  Commands Typed: ${commandHistory.length}`);
    if (commandHistory.length > 0) {
      lines.push('  Command History:');
      commandHistory.slice(-10).forEach((cmd, i) => {
        lines.push(`    ${i + 1}. ${cmd}`);
      });
    }
    lines.push('');
    
    // Terminal Output - Show what user sees
    lines.push('📟 TERMINAL OUTPUT:');
    lines.push('─'.repeat(50));
    
    // Get non-system lines (actual terminal interaction)
    const relevantLines = terminalLines.filter(line => 
      line.type !== 'system'
    ).slice(-15);
    
    if (relevantLines.length > 0) {
      relevantLines.forEach(line => {
        // Format based on line type to match what user sees
        if (line.type === 'error') {
          lines.push(`ERROR: ${line.content}`);
        } else if (line.type === 'output') {
          lines.push(line.content);
        } else {
          // prompt and input show as-is (they already include the prompt)
          lines.push(line.content);
        }
      });
    } else {
      lines.push('(No terminal output yet)');
    }
    lines.push('─'.repeat(50));
    lines.push('');
    
    // Results if available
    if (exerciseResult) {
      lines.push('📊 CURRENT PROGRESS:');
      lines.push(`  Score: ${exerciseResult.score}/${exerciseResult.maxScore}`);
      lines.push(`  Tasks Completed: ${exerciseResult.tasksCompleted}/${exerciseResult.totalTasks}`);
      lines.push(`  Status: ${exerciseResult.passed ? '✅ PASSED' : '⏳ IN PROGRESS'}`);
      lines.push('');
      
      if (exerciseResult.feedback.length > 0) {
        lines.push('💬 FEEDBACK:');
        exerciseResult.feedback.forEach(fb => {
          if (!fb.includes('🌟') && !fb.includes('✨') && !fb.includes('✓ Passed') && !fb.includes('✗ Did not')) {
            lines.push(`  ${fb}`);
          }
        });
        lines.push('');
      }
    }
    
    // Hints
    lines.push('💡 AVAILABLE HINTS:');
    currentExercise.hints.forEach((hint, i) => {
      lines.push(`  ${i + 1}. ${hint}`);
    });
    lines.push('');
    
    // Help request
    lines.push('─'.repeat(60));
    lines.push('Please help me complete the remaining tasks!');
    lines.push('What commands should I type next?');
    lines.push('─'.repeat(60));
    
    return lines.join('\n');
  }, [currentExercise, exerciseResult, currentPath, commandHistory, terminalLines]);

  const copyToClipboard = useCallback(async () => {
    const state = generateShareableState();
    if (state) {
      await navigator.clipboard.writeText(state);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [generateShareableState]);

  const startExercise = useCallback(() => {
    // Reset terminal first
    onResetTerminal?.();
    
    const exercise = exerciseGenerator.generateExercise(difficulty);
    setCurrentExercise(exercise);
    setExerciseResult(null);
    setStartTime(Date.now());
    setIsActive(true);
    setShowHints(false);
    setExpandedTasks([]);
    setCompletedTaskIds(new Set()); // Reset completed tasks
  }, [difficulty, onResetTerminal]);

  const checkProgress = useCallback(() => {
    if (!currentExercise || !isActive || isValidatingRef.current) return;
    
    isValidatingRef.current = true;

    const context: TaskValidationContext = {
      commandHistory,
      filesystem,
      currentPath: currentPathRef.current, // Always use latest path
      lastCommand,
    };

    const result = exerciseGenerator.gradeExercise(currentExercise, context, startTime, completedTaskIds);
    
    // Update persistent completed tasks
    const newlyCompleted = new Set(completedTaskIds);
    result.taskResults.forEach((taskResult, index) => {
      if (taskResult.passed) {
        newlyCompleted.add(currentExercise.tasks[index].id);
      }
    });
    if (newlyCompleted.size !== completedTaskIds.size) {
      setCompletedTaskIds(newlyCompleted);
    }
    
    setExerciseResult(result);

    if (result.passed) {
      setIsActive(false);
      onExerciseComplete?.(result);
    }
    
    // Release the lock after a microtask to ensure state updates are processed
    Promise.resolve().then(() => {
      isValidatingRef.current = false;
    });
  }, [currentExercise, isActive, commandHistory, filesystem, lastCommand, startTime, onExerciseComplete, completedTaskIds]);

  const resetExercise = useCallback(() => {
    setCurrentExercise(null);
    setExerciseResult(null);
    setIsActive(false);
    setShowHints(false);
    setCompletedTaskIds(new Set());
  }, []);

  // Auto-check progress when command is executed
  useEffect(() => {
    if (isActive && lastCommand) {
      checkProgress();
    }
  }, [lastCommand, isActive, checkProgress]);

  // Also re-check when currentPath changes (for navigation validators)
  // Use ref to track last validated path to avoid redundant checks
  const lastValidatedPathRef = useRef(currentPath);
  useEffect(() => {
    if (isActive && currentPath !== lastValidatedPathRef.current) {
      lastValidatedPathRef.current = currentPath;
      // Small delay to ensure all state is settled
      const timer = setTimeout(() => checkProgress(), 50);
      return () => clearTimeout(timer);
    }
  }, [currentPath, isActive]); // Intentionally NOT depending on checkProgress

  const toggleTask = (taskId: string) => {
    setExpandedTasks(prev => 
      prev.includes(taskId) 
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'beginner': return 'text-emerald-400 bg-emerald-500/10';
      case 'intermediate': return 'text-amber-400 bg-amber-500/10';
      case 'advanced': return 'text-rose-400 bg-rose-500/10';
      default: return 'text-gray-400 bg-gray-500/10';
    }
  };

  if (!currentExercise) {
    return (
      <div className="h-full flex flex-col bg-gray-900 p-4">
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <Trophy className="w-16 h-16 text-amber-400 mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Random Exercise Challenge</h2>
          <p className="text-gray-400 mb-6 max-w-md">
            Test your terminal skills with randomly generated exercises. 
            Complete tasks to earn points and pass the challenge!
          </p>
          
          <div className="flex gap-2 mb-6">
            {(['beginner', 'intermediate', 'advanced'] as const).map((diff) => (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all
                  ${difficulty === diff 
                    ? getDifficultyColor(diff) + ' ring-1 ring-current'
                    : 'text-gray-400 hover:bg-gray-800'
                  }
                `}
              >
                {diff}
              </button>
            ))}
          </div>
          
          <button
            onClick={startExercise}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors"
          >
            <Play className="w-5 h-5" />
            Start Exercise
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Header */}
      <div className="px-4 py-3 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Trophy className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-medium text-white">{currentExercise.title}</h3>
              <p className="text-xs text-gray-400">{currentExercise.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-1 text-blue-400 hover:text-blue-300 text-xs px-2 py-1 rounded hover:bg-blue-400/10 transition-colors"
              title="Copy exercise state for AI help"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied!' : 'Copy for AI'}
            </button>
            <span className={`text-xs px-2 py-1 rounded-full capitalize ${getDifficultyColor(currentExercise.difficulty)}`}>
              {currentExercise.difficulty}
            </span>
            {isActive && (
              <button
                onClick={resetExercise}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                title="Give up"
              >
                <XCircle className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Timer */}
      {isActive && (
        <div className="px-4 py-2 bg-gray-800/50 border-b border-gray-700">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-gray-400">
              <Clock className="w-4 h-4" />
              {(() => {
                const limit = currentExercise.timeLimit || 300;
                const over = elapsed > limit;
                const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
                return (
                  <span className={over ? 'text-rose-400' : ''}>
                    {fmt(elapsed)} / {fmt(limit)}{over ? ' (over limit)' : ''}
                  </span>
                );
              })()}
            </div>
            <button
              onClick={() => setShowHints(!showHints)}
              className="text-amber-400 hover:text-amber-300 text-xs px-2 py-1 rounded hover:bg-amber-400/10 transition-colors"
            >
              {showHints ? 'Hide hints' : 'Show hints'}
            </button>
          </div>
        </div>
      )}

      {/* Hints */}
      {showHints && currentExercise.hints.length > 0 && (
        <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/20">
          <p className="text-xs text-amber-400 font-medium mb-1">Hints:</p>
          <ul className="text-xs text-amber-300/80 space-y-1">
            {currentExercise.hints.map((hint, i) => (
              <li key={i} className="flex items-start gap-1">
                <span className="text-amber-500">•</span>
                {hint}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tasks */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {currentExercise.tasks.map((task, index) => {
          const isExpanded = expandedTasks.includes(task.id);
          // Get feedback for this specific task by index (feedback array matches task order)
          const taskFeedbacks = exerciseResult?.feedback.filter(f => 
            f.startsWith('✓ Task completed:') || f.startsWith('✗ Task not complete:')
          ) || [];
          const taskStatus = taskFeedbacks[index];
          const isCompleted = taskStatus?.startsWith('✓ Task completed');
          
          return (
            <div
              key={task.id}
              className={`
                border rounded-lg overflow-hidden
                ${isCompleted ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-gray-700 bg-gray-800/50'}
              `}
            >
              <button
                onClick={() => toggleTask(task.id)}
                className="w-full flex items-center justify-between px-3 py-2 text-left"
              >
                <div className="flex items-center gap-2">
                  <span className={`
                    w-5 h-5 rounded-full flex items-center justify-center text-xs
                    ${isCompleted 
                      ? 'bg-emerald-500/20 text-emerald-400' 
                      : 'bg-gray-700 text-gray-500'
                    }
                  `}>
                    {isCompleted ? <CheckCircle className="w-3 h-3" /> : index + 1}
                  </span>
                  <span className={`text-sm ${isCompleted ? 'text-emerald-300' : 'text-gray-300'}`}>
                    {task.description}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">{task.points} pts</span>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </div>
              </button>
              
              {isExpanded && taskStatus && (
                <div className="px-3 pb-2 text-xs text-gray-400">
                  {taskStatus}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Results */}
      {exerciseResult && (
        <div className={`
          px-4 py-3 border-t
          ${exerciseResult.passed ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-gray-800 border-gray-700'}
        `}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-white">
              Score: {exerciseResult.score}/{exerciseResult.maxScore}
            </span>
            <span className={`
              text-xs px-2 py-1 rounded-full
              ${exerciseResult.passed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}
            `}>
              {exerciseResult.passed ? 'PASSED' : 'IN PROGRESS'}
            </span>
          </div>
          
          <div className="text-xs text-gray-400 mb-2">
            Tasks: {exerciseResult.tasksCompleted}/{exerciseResult.totalTasks} • Time: {exerciseResult.timeTaken}s
          </div>
          
          {!isActive && exerciseResult.passed && (
            <button
              onClick={startExercise}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Try Another Exercise
            </button>
          )}
        </div>
      )}

      {/* Manual Check Button */}
      {isActive && (
        <div className="px-4 py-3 border-t border-gray-700 bg-gray-800">
          <button
            onClick={checkProgress}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <CheckCircle className="w-4 h-4" />
            Check Progress
          </button>
        </div>
      )}
    </div>
  );
};

export default ExercisePanel;

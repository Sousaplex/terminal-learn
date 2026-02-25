import { useState, useCallback, useEffect, useRef } from 'react';
import { useTerminal } from './hooks/useTerminal';
import { Terminal, FileExplorer } from './components/Terminal';
import { Header, Sidebar } from './components/Layout';
import { LessonPanel } from './components/Lessons';
import { ExercisePanel } from './components/Exercises';
import { sampleModules } from './lib/lessons';
import type { LessonModule, UserProgress } from './types';
import type { ExerciseResult } from './lib/exercises';
import './App.css';

// Initial user progress
const initialProgress: UserProgress = {
  userId: 'anonymous',
  completedLessons: [],
  lessonRecords: [],
  achievements: [],
  xp: 0,
  streak: 1,
  lastActivityDate: new Date().toISOString().split('T')[0],
  activityHistory: [],
  level: 1,
  lastUpdated: new Date(),
};

function App() {
  // Terminal state
  const { lines, currentPath, commandHistory, lastCommand, executeCommand, navigateHistory, getCompletions, filesystem, previousFilesystem, clearTerminal, resetToHome, resetFilesystem, applyLessonState } = useTerminal();
  
  // View mode: 'lessons' | 'exercises'
  const [viewMode, setViewMode] = useState<'lessons' | 'exercises'>('lessons');

  // Lesson state
  const [modules] = useState<LessonModule[]>(sampleModules);
  const [activeModuleId, setActiveModuleId] = useState<string>(sampleModules[0]?.id || '');
  const [activeLessonId, setActiveLessonId] = useState<string>(
    sampleModules[0]?.lessons[0]?.id || ''
  );
  const [progress, setProgress] = useState<UserProgress>(initialProgress);
  
  // Track last applied lesson ID to prevent stale closure issues
  const lastAppliedLessonId = useRef<string>('');
  
  // Track filesystem changes for visual feedback
  const [changedPaths, setChangedPaths] = useState<string[]>([]);
  const prevFilesystemRef = useRef<typeof filesystem | null>(null);
  
  // Detect filesystem changes after commands
  useEffect(() => {
    if (!filesystem || !lastCommand) return;
    
    // Compare with previous filesystem state to find changes
    if (prevFilesystemRef.current) {
      const changes: string[] = [];
      
      // Helper to get all paths in filesystem
      const getAllPaths = (fs: typeof filesystem, path = '/'): string[] => {
        try {
          const node = fs.getNode(path);
          if (!node) return [];
          
          const paths = [path];
          if (node.type === 'directory' && node.children) {
            for (const [name] of node.children) {
              const childPath = path === '/' ? `/${name}` : `${path}/${name}`;
              paths.push(...getAllPaths(fs, childPath));
            }
          }
          return paths;
        } catch {
          return [];
        }
      };
      
      const currentPaths = getAllPaths(filesystem);
      const prevPaths = getAllPaths(prevFilesystemRef.current);
      
      // Find new paths (created)
      const newPaths = currentPaths.filter(p => !prevPaths.includes(p));
      changes.push(...newPaths);
      
      // Find removed paths (deleted)
      const removedPaths = prevPaths.filter(p => !currentPaths.includes(p));
      changes.push(...removedPaths);
      
      // Find modified paths (check if content/size changed)
      for (const path of currentPaths) {
        if (prevPaths.includes(path)) {
          try {
            const curr = filesystem.getNode(path);
            const prev = prevFilesystemRef.current.getNode(path);
            if (curr && prev) {
              // Check content for files
              if (curr.type === 'file' && prev.type === 'file') {
                if (curr.content !== prev.content || curr.modified?.getTime() !== prev.modified?.getTime()) {
                  changes.push(path);
                }
              }
              // Check children count for directories
              else if (curr.type === 'directory' && prev.type === 'directory') {
                if (curr.children?.size !== prev.children?.size) {
                  changes.push(path);
                }
              }
            }
          } catch {
            // Ignore errors
          }
        }
      }
      
      if (changes.length > 0) {
        setChangedPaths(changes);
        // Clear after animation duration
        const timer = setTimeout(() => setChangedPaths([]), 1600);
        return () => clearTimeout(timer);
      }
    }
    
    // Store current state for next comparison
    prevFilesystemRef.current = filesystem;
  }, [filesystem, lastCommand]);

  // Get active module and lesson
  const activeModule = modules.find((m) => m.id === activeModuleId) || modules[0];
  const activeLesson = activeModule?.lessons.find((l) => l.id === activeLessonId) || activeModule?.lessons[0];

  // Apply lesson filesystem state when lesson changes
  useEffect(() => {
    if (viewMode === 'lessons' && activeLesson?.exercise?.startingState) {
      if (lastAppliedLessonId.current !== activeLesson.id) {
        applyLessonState(activeLesson.exercise.startingState);
        clearTerminal();
        lastAppliedLessonId.current = activeLesson.id;
      }
    }
  }, [activeLessonId, activeLesson, viewMode, applyLessonState, clearTerminal]);

  // Calculate current module index
  const currentModuleIndex = modules.findIndex((m) => m.id === activeModuleId);
  const currentModuleNumber = currentModuleIndex >= 0 ? currentModuleIndex + 1 : 1;

  // Handle command execution
  const handleCommand = useCallback(
    (cmd: string) => {
      executeCommand(cmd);
    },
    [executeCommand]
  );

  // Handle history navigation
  const handleHistoryUp = useCallback(() => {
    return navigateHistory('up');
  }, [navigateHistory]);

  const handleHistoryDown = useCallback(() => {
    return navigateHistory('down');
  }, [navigateHistory]);
  
  // Handle exercise completion
  const handleExerciseComplete = useCallback((result: ExerciseResult) => {
    if (result.passed) {
      setProgress((prev) => ({
        ...prev,
        xp: prev.xp + Math.floor(result.score / 10),
        lastUpdated: new Date(),
      }));
    }
  }, []);

  // Handle lesson completion
  const handleLessonComplete = useCallback(() => {
    if (!activeLesson) return;

    setProgress((prev) => {
      if (prev.completedLessons.includes(activeLesson.id)) {
        return prev;
      }

      return {
        ...prev,
        completedLessons: [...prev.completedLessons, activeLesson.id],
        xp: prev.xp + 10,
        lastUpdated: new Date(),
      };
    });

    // Move to next lesson if available
    const currentIndex = activeModule?.lessons.findIndex((l) => l.id === activeLesson.id) ?? -1;
    if (activeModule && currentIndex >= 0 && currentIndex < activeModule.lessons.length - 1) {
      setActiveLessonId(activeModule.lessons[currentIndex + 1].id);
    }
  }, [activeLesson, activeModule]);

  // Handle module selection
  const handleModuleSelect = useCallback(
    (moduleId: string) => {
      setActiveModuleId(moduleId);
      const module = modules.find((m) => m.id === moduleId);
      if (module && module.lessons.length > 0) {
        setActiveLessonId(module.lessons[0].id);
        // Reset the last applied lesson ID when switching modules
        lastAppliedLessonId.current = '';
      }
    },
    [modules]
  );

  // Persist progress to localStorage
  useEffect(() => {
    const saved = localStorage.getItem('terminal-learn-progress');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setProgress((prev) => ({ ...prev, ...parsed }));
      } catch {
        // Ignore parse errors
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('terminal-learn-progress', JSON.stringify({
      completedLessons: progress.completedLessons,
      xp: progress.xp,
      streak: progress.streak,
      lastActivityDate: progress.lastActivityDate,
    }));
  }, [progress]);

  return (
    <div className="h-screen bg-gray-950 flex flex-col overflow-hidden">
      {/* Header - Fixed height */}
      <div className="flex-shrink-0">
        <Header
          currentModule={currentModuleNumber}
          totalModules={modules.length}
          xp={progress.xp}
          streak={progress.streak}
        />
      </div>

      {/* Main Content - Fixed height, fills remaining space */}
      <div className="flex-1 flex min-h-0">
        {/* Sidebar - Scrollable independently */}
        <div className="hidden lg:block w-72 border-r border-gray-800 bg-gray-50 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent">
          <Sidebar
            modules={modules}
            activeModuleId={activeModuleId}
            onSelectModule={handleModuleSelect}
            completedLessons={progress.completedLessons}
            onSelectLesson={setActiveLessonId}
          />
        </div>

        {/* Lesson/Exercise Panel - Scrollable independently */}
        <div className="w-full lg:w-2/5 border-r border-gray-800 bg-white overflow-hidden flex flex-col">
          {/* View Mode Toggle */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setViewMode('lessons')}
              className={`
                flex-1 px-4 py-3 text-sm font-medium transition-colors
                ${viewMode === 'lessons'
                  ? 'bg-white text-gray-900 border-b-2 border-emerald-500'
                  : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                }
              `}
            >
              📚 Lessons
            </button>
            <button
              onClick={() => setViewMode('exercises')}
              className={`
                flex-1 px-4 py-3 text-sm font-medium transition-colors
                ${viewMode === 'exercises'
                  ? 'bg-white text-gray-900 border-b-2 border-emerald-500'
                  : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                }
              `}
            >
              🎯 Random Exercises
            </button>
          </div>
          
          {/* Content */}
          <div className="flex-1 overflow-hidden">
            {viewMode === 'lessons' ? (
              activeLesson && (
                <LessonPanel
                  lesson={activeLesson}
                  isCompleted={progress.completedLessons.includes(activeLesson.id)}
                  onComplete={handleLessonComplete}
                  filesystem={filesystem}
                  previousFilesystem={previousFilesystem}
                  commandHistory={commandHistory}
                  lastCommand={lastCommand}
                />
              )
            ) : (
              <ExercisePanel
                filesystem={filesystem}
                currentPath={currentPath}
                commandHistory={commandHistory}
                lastCommand={lastCommand}
                terminalLines={lines}
                onExerciseComplete={handleExerciseComplete}
                onResetTerminal={() => { clearTerminal(); resetToHome(); resetFilesystem(); }}
              />
            )}
          </div>
        </div>

        {/* Terminal + File Explorer - Split layout */}
        <div className="hidden lg:flex flex-1 flex-col bg-gray-950 overflow-hidden">
          {/* Terminal - Top (50%) */}
          <div className="flex-1 p-4 pb-2 min-h-0">
            <Terminal
              lines={lines}
              onCommand={handleCommand}
              currentPath={currentPath}
              onHistoryUp={handleHistoryUp}
              onHistoryDown={handleHistoryDown}
              getCompletions={getCompletions}
            />
          </div>
          
          {/* File Explorer - Bottom (50%) */}
          <div className="flex-1 min-h-0 px-4 pb-4">
            <div className="h-full rounded-lg overflow-hidden border border-gray-800">
              <FileExplorer
                currentPath={currentPath}
                filesystem={filesystem}
                changedPaths={changedPaths}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Terminal Toggle */}
      <div className="lg:hidden fixed bottom-4 right-4 z-50">
        <button
          onClick={() => {
            const terminal = document.getElementById('mobile-terminal');
            if (terminal) {
              terminal.classList.toggle('hidden');
            }
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 9l3 3-3 3m5 0h3"
            />
          </svg>
        </button>
      </div>

      {/* Mobile Terminal Overlay */}
      <div
        id="mobile-terminal"
        className="hidden lg:hidden fixed inset-0 z-40 bg-gray-950 p-4 pt-16"
      >
        <button
          onClick={() => {
            const terminal = document.getElementById('mobile-terminal');
            if (terminal) {
              terminal.classList.add('hidden');
            }
          }}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
        <div className="h-full flex flex-col">
          {/* Terminal - Top (50%) */}
          <div className="flex-1 min-h-0 mb-2">
            <Terminal
              lines={lines}
              onCommand={handleCommand}
              currentPath={currentPath}
              onHistoryUp={handleHistoryUp}
              onHistoryDown={handleHistoryDown}
              getCompletions={getCompletions}
            />
          </div>
          
          {/* File Explorer - Bottom (50%) */}
          <div className="flex-1 min-h-0 rounded-lg overflow-hidden border border-gray-800">
            <FileExplorer
              currentPath={currentPath}
              filesystem={filesystem}
              changedPaths={changedPaths}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

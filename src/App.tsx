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

// --- Progress helpers ---------------------------------------------------
function todayStr(): string {
  return new Date().toISOString().split('T')[0];
}
function yesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}
// Given the previous activity date + streak, compute the streak after activity today.
function bumpStreak(prevDate: string, prevStreak: number): { streak: number; lastActivityDate: string } {
  const today = todayStr();
  if (prevDate === today) return { streak: prevStreak || 1, lastActivityDate: today };
  if (prevDate === yesterdayStr()) return { streak: prevStreak + 1, lastActivityDate: today };
  return { streak: 1, lastActivityDate: today };
}
// 100 XP per level.
function levelForXp(xp: number): number {
  return Math.floor(xp / 100) + 1;
}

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

  // Mobile navigation drawer (sidebar is hidden on small screens by default)
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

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

  // Detect filesystem changes after each command by diffing the live filesystem
  // against the snapshot the terminal hook captured *before* the command ran.
  // (The live `filesystem` is a single mutated instance, so it can only be
  // compared against the separate `previousFilesystem` clone — never itself.)
  useEffect(() => {
    if (!filesystem || !previousFilesystem || !lastCommand) return;

    const changes: string[] = [];

    // Helper to collect every path in a filesystem tree
    const getAllPaths = (fs: typeof filesystem, path = '/'): string[] => {
      try {
        const node = fs.getNodeOrNull(path);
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
    const prevPaths = getAllPaths(previousFilesystem);

    // Created and deleted paths
    changes.push(...currentPaths.filter((p) => !prevPaths.includes(p)));
    changes.push(...prevPaths.filter((p) => !currentPaths.includes(p)));

    // Modified paths (content or child-count changes)
    for (const path of currentPaths) {
      if (!prevPaths.includes(path)) continue;
      const curr = filesystem.getNodeOrNull(path);
      const prev = previousFilesystem.getNodeOrNull(path);
      if (!curr || !prev) continue;
      if (curr.type === 'file' && prev.type === 'file') {
        if (curr.content !== prev.content) changes.push(path);
      } else if (curr.type === 'directory' && prev.type === 'directory') {
        if (curr.children?.size !== prev.children?.size) changes.push(path);
      }
    }

    if (changes.length > 0) {
      setChangedPaths(changes);
      const timer = setTimeout(() => setChangedPaths([]), 1600);
      return () => clearTimeout(timer);
    }
  }, [filesystem, previousFilesystem, lastCommand]);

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
  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);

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
      setProgress((prev) => {
        const xp = prev.xp + Math.floor(result.score / 10);
        const { streak, lastActivityDate } = bumpStreak(prev.lastActivityDate, prev.streak);
        return {
          ...prev,
          xp,
          level: levelForXp(xp),
          streak,
          lastActivityDate,
          lastUpdated: new Date(),
        };
      });
    }
  }, []);

  // Handle lesson completion
  const handleLessonComplete = useCallback(() => {
    if (!activeLesson) return;

    setProgress((prev) => {
      if (prev.completedLessons.includes(activeLesson.id)) {
        return prev;
      }

      const xp = prev.xp + 10;
      const { streak, lastActivityDate } = bumpStreak(prev.lastActivityDate, prev.streak);
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, activeLesson.id],
        xp,
        level: levelForXp(xp),
        streak,
        lastActivityDate,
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
        setProgress((prev) => {
          const merged = { ...prev, ...parsed };
          // If the last activity wasn't today or yesterday, the streak is broken.
          if (merged.lastActivityDate !== todayStr() && merged.lastActivityDate !== yesterdayStr()) {
            merged.streak = 0;
          }
          merged.level = levelForXp(merged.xp);
          return merged;
        });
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
          completedLessons={progress.completedLessons.length}
          totalLessons={totalLessons}
          level={progress.level}
          xp={progress.xp}
          streak={progress.streak}
        />
      </div>

      {/* Main Content - Fixed height, fills remaining space */}
      <div className="flex-1 flex min-h-0">
        {/* Sidebar - Scrollable independently (desktop) */}
        <div className="hidden lg:block w-72 border-r border-gray-800 bg-gray-50 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent">
          <Sidebar
            modules={modules}
            activeModuleId={activeModuleId}
            activeLessonId={activeLessonId}
            onSelectModule={handleModuleSelect}
            completedLessons={progress.completedLessons}
            onSelectLesson={setActiveLessonId}
          />
        </div>

        {/* Sidebar - Mobile slide-over drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => setMobileNavOpen(false)}
            />
            <div className="relative w-72 max-w-[80%] h-full bg-gray-50 shadow-xl overflow-y-auto">
              <Sidebar
                modules={modules}
                activeModuleId={activeModuleId}
                activeLessonId={activeLessonId}
                onSelectModule={(id) => { handleModuleSelect(id); }}
                completedLessons={progress.completedLessons}
                onSelectLesson={(id) => { setActiveLessonId(id); setMobileNavOpen(false); }}
              />
            </div>
          </div>
        )}

        {/* Lesson/Exercise Panel - Scrollable independently */}
        <div className="w-full lg:w-2/5 border-r border-gray-800 bg-white overflow-hidden flex flex-col">
          {/* View Mode Toggle */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden px-4 py-3 text-gray-500 hover:bg-gray-100 border-r border-gray-200"
              aria-label="Open module navigation"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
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
                  key={activeLesson.id}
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

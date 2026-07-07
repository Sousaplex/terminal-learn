import React from 'react';
import {
  CheckCircle2,
  Circle,
  Play,
  Terminal,
  FileText,
  Settings,
  Compass,
  FolderTree,
  Workflow,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import type { LessonModule } from '../../types';

interface SidebarProps {
  modules: LessonModule[];
  activeModuleId: string;
  activeLessonId?: string;
  onSelectModule: (moduleId: string) => void;
  completedLessons: string[];
  onSelectLesson?: (lessonId: string) => void;
}

const getModuleIcon = (iconName?: string) => {
  const iconClass = "w-5 h-5";
  switch (iconName) {
    case 'compass':
      return <Compass className={iconClass} />;
    case 'folder-tree':
      return <FolderTree className={iconClass} />;
    case 'file-text':
      return <FileText className={iconClass} />;
    case 'workflow':
      return <Workflow className={iconClass} />;
    case 'settings':
      return <Settings className={iconClass} />;
    default:
      return <Terminal className={iconClass} />;
  }
};

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'beginner':
      return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    case 'intermediate':
      return 'text-amber-600 bg-amber-50 border-amber-200';
    case 'advanced':
      return 'text-rose-600 bg-rose-50 border-rose-200';
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200';
  }
};

export const Sidebar: React.FC<SidebarProps> = ({
  modules,
  activeModuleId,
  activeLessonId,
  onSelectModule,
  completedLessons,
  onSelectLesson,
}) => {
  const calculateModuleProgress = (module: LessonModule): number => {
    if (module.lessons.length === 0) return 0;
    const completedInModule = module.lessons.filter((lesson) =>
      completedLessons.includes(lesson.id)
    ).length;
    return Math.round((completedInModule / module.lessons.length) * 100);
  };

  const isModuleComplete = (module: LessonModule): boolean => {
    return module.lessons.every((lesson) => completedLessons.includes(lesson.id));
  };

  const isModuleInProgress = (module: LessonModule): boolean => {
    const completedCount = module.lessons.filter((lesson) =>
      completedLessons.includes(lesson.id)
    ).length;
    return completedCount > 0 && completedCount < module.lessons.length;
  };

  return (
    <aside className="w-full h-full bg-gray-50 border-r border-gray-200 flex flex-col">
      {/* Sidebar Header */}
      <div className="px-4 py-4 border-b border-gray-200 bg-white">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
          Learning Modules
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          {completedLessons.length} of{' '}
          {modules.reduce((acc, m) => acc + m.lessons.length, 0)} lessons completed
        </p>
      </div>

      {/* Module List */}
      <div className="flex-1 overflow-y-auto py-2">
        {modules.map((module, index) => {
          const progress = calculateModuleProgress(module);
          const isActive = module.id === activeModuleId;
          const isComplete = isModuleComplete(module);
          const inProgress = isModuleInProgress(module);

          return (
            <div key={module.id}>
            <button
              onClick={() => onSelectModule(module.id)}
              className={`
                w-full text-left px-4 py-3 transition-all duration-200
                hover:bg-gray-100 focus:outline-none focus:bg-gray-100
                ${isActive ? 'bg-white border-l-4 border-emerald-500 shadow-sm' : 'border-l-4 border-transparent'}
              `}
            >
              <div className="flex items-start gap-3">
                {/* Icon & Status */}
                <div className={`
                  flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center
                  ${isActive ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-500'}
                  ${isComplete ? 'bg-emerald-50 text-emerald-600' : ''}
                `}>
                  {isComplete ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : inProgress ? (
                    <Play className="w-5 h-5" />
                  ) : (
                    getModuleIcon(module.icon)
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-gray-400">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className={`
                      text-sm font-medium truncate
                      ${isActive ? 'text-gray-900' : 'text-gray-700'}
                    `}>
                      {module.title}
                    </h3>
                  </div>
                  
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                    {module.description}
                  </p>

                  {/* Progress Bar */}
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`
                          h-full rounded-full transition-all duration-300
                          ${isComplete ? 'bg-emerald-500' : 'bg-emerald-400'}
                        `}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-400 min-w-[32px]">
                      {progress}%
                    </span>
                  </div>

                  {/* Difficulty Badge */}
                  <div className="mt-2 flex items-center gap-2">
                    <span className={`
                      text-[10px] px-2 py-0.5 rounded-full border font-medium capitalize
                      ${getDifficultyColor(module.difficulty)}
                    `}>
                      {module.difficulty}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {module.lessons.length} lessons
                    </span>
                  </div>
                </div>

                {/* Status Indicator + expand chevron */}
                <div className="flex-shrink-0 self-center flex items-center gap-1">
                  {isComplete ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : inProgress ? (
                    <Circle className="w-5 h-5 text-emerald-400 fill-emerald-100" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-300" />
                  )}
                  {isActive ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-300" />
                  )}
                </div>
              </div>
            </button>

            {/* Lesson list for the active module */}
            {isActive && onSelectLesson && (
              <ul className="bg-white pb-2">
                {module.lessons.map((lesson, lessonIndex) => {
                  const lessonDone = completedLessons.includes(lesson.id);
                  const lessonActive = lesson.id === activeLessonId;
                  return (
                    <li key={lesson.id}>
                      <button
                        onClick={() => onSelectLesson(lesson.id)}
                        className={`
                          w-full text-left pl-16 pr-4 py-2 flex items-center gap-2 text-sm transition-colors
                          ${lessonActive
                            ? 'bg-emerald-50 text-emerald-800 font-medium'
                            : 'text-gray-600 hover:bg-gray-50'}
                        `}
                      >
                        {lessonDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-gray-300 flex-shrink-0" />
                        )}
                        <span className="truncate">
                          {lessonIndex + 1}. {lesson.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            </div>
          );
        })}
      </div>

      {/* Sidebar Footer */}
      <div className="px-4 py-3 border-t border-gray-200 bg-gray-100">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Overall Progress</span>
          <span className="font-medium text-gray-700">
            {Math.round(
              (completedLessons.length /
                modules.reduce((acc, m) => acc + m.lessons.length, 0)) *
                100
            )}%
          </span>
        </div>
        <div className="mt-2 h-2 bg-gray-300 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
            style={{
              width: `${
                (completedLessons.length /
                  modules.reduce((acc, m) => acc + m.lessons.length, 0)) *
                100
              }%`,
            }}
          />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

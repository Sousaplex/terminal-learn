import React from 'react';
import {
  Clock,
  BookOpen,
  CheckCircle2,
  Play,
  Lock,
  Terminal,
  FileText,
  Settings,
  Compass,
  FolderTree,
  Workflow,
} from 'lucide-react';
import type { LessonModule } from '../../types';

interface LessonCardProps {
  module: LessonModule;
  progress: number;
  isActive: boolean;
  onClick?: () => void;
  isLocked?: boolean;
}

const getModuleIcon = (iconName?: string, className = 'w-6 h-6') => {
  switch (iconName) {
    case 'compass':
      return <Compass className={className} />;
    case 'folder-tree':
      return <FolderTree className={className} />;
    case 'file-text':
      return <FileText className={className} />;
    case 'workflow':
      return <Workflow className={className} />;
    case 'settings':
      return <Settings className={className} />;
    default:
      return <Terminal className={className} />;
  }
};

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'beginner':
      return {
        badge: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        icon: 'bg-emerald-100 text-emerald-600',
        progress: 'bg-emerald-500',
      };
    case 'intermediate':
      return {
        badge: 'bg-amber-100 text-amber-700 border-amber-200',
        icon: 'bg-amber-100 text-amber-600',
        progress: 'bg-amber-500',
      };
    case 'advanced':
      return {
        badge: 'bg-rose-100 text-rose-700 border-rose-200',
        icon: 'bg-rose-100 text-rose-600',
        progress: 'bg-rose-500',
      };
    default:
      return {
        badge: 'bg-gray-100 text-gray-700 border-gray-200',
        icon: 'bg-gray-100 text-gray-600',
        progress: 'bg-gray-500',
      };
  }
};

const getEstimatedTime = (lessons: { estimatedTime: number }[]): number => {
  return lessons.reduce((acc, lesson) => acc + lesson.estimatedTime, 0);
};

export const LessonCard: React.FC<LessonCardProps> = ({
  module,
  progress,
  isActive,
  onClick,
  isLocked = false,
}) => {
  const colors = getDifficultyColor(module.difficulty);
  const totalTime = getEstimatedTime(module.lessons);
  const isComplete = progress === 100;

  return (
    <button
      onClick={onClick}
      disabled={isLocked}
      className={`
        w-full text-left group relative overflow-hidden
        rounded-xl border-2 transition-all duration-300
        ${
          isLocked
            ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-70'
            : isActive
            ? 'border-emerald-500 bg-white shadow-lg ring-2 ring-emerald-500/20'
            : 'border-gray-200 bg-white hover:border-emerald-300 hover:shadow-md'
        }
      `}
    >
      {/* Progress Bar (top) */}
      {!isLocked && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gray-100">
          <div
            className={`h-full transition-all duration-500 ${colors.progress}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <div className="p-5 pt-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className={`p-3 rounded-xl ${isLocked ? 'bg-gray-100' : colors.icon}`}>
            {isLocked ? (
              <Lock className="w-6 h-6 text-gray-400" />
            ) : (
              getModuleIcon(module.icon)
            )}
          </div>

          <div className="flex items-center gap-2">
            {isComplete && !isLocked && (
              <span className="inline-flex items-center justify-center w-6 h-6 bg-emerald-100 rounded-full">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </span>
            )}
            {isActive && !isLocked && !isComplete && (
              <span className="inline-flex items-center justify-center w-6 h-6 bg-emerald-100 rounded-full animate-pulse">
                <Play className="w-4 h-4 text-emerald-600" />
              </span>
            )}
            <span
              className={`
                text-xs px-2.5 py-1 rounded-full border font-medium capitalize
                ${isLocked ? 'bg-gray-100 text-gray-500 border-gray-200' : colors.badge}
              `}
            >
              {module.difficulty}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="mt-4">
          <h3
            className={`font-bold text-lg ${
              isLocked ? 'text-gray-500' : 'text-gray-900 group-hover:text-emerald-700'
            } transition-colors`}
          >
            {module.title}
          </h3>
          <p className={`text-sm mt-1 ${isLocked ? 'text-gray-400' : 'text-gray-600'}`}>
            {module.description}
          </p>
        </div>

        {/* Footer Stats */}
        <div className="mt-4 flex items-center gap-4 text-sm">
          <div
            className={`flex items-center gap-1.5 ${
              isLocked ? 'text-gray-400' : 'text-gray-500'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>{module.lessons.length} lessons</span>
          </div>
          <div
            className={`flex items-center gap-1.5 ${
              isLocked ? 'text-gray-400' : 'text-gray-500'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{totalTime} min</span>
          </div>
        </div>

        {/* Progress Footer */}
        {!isLocked && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between text-sm">
              <span className={isComplete ? 'text-emerald-600 font-medium' : 'text-gray-500'}>
                {isComplete
                  ? 'Module Complete!'
                  : progress > 0
                  ? `${Math.round(progress)}% complete`
                  : 'Not started'}
              </span>
              {progress > 0 && !isComplete && (
                <span className="text-gray-400">
                  {Math.round((progress / 100) * module.lessons.length)}/{module.lessons.length}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Locked Overlay Message */}
        {isLocked && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-400 text-center">
              Complete previous modules to unlock
            </p>
          </div>
        )}
      </div>
    </button>
  );
};

export default LessonCard;

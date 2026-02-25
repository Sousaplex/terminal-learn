import React from 'react';
import { Terminal, Trophy, Flame, BookOpen } from 'lucide-react';

interface HeaderProps {
  currentModule: number;
  totalModules: number;
  xp?: number;
  streak?: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentModule,
  totalModules,
  xp = 0,
  streak = 0,
}) => {
  return (
    <header className="bg-gray-900 border-b border-gray-800 px-4 py-3">
      <div className="flex items-center justify-between max-w-full">
        {/* App Title */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 bg-emerald-500/10 rounded-lg">
            <Terminal className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">Terminal Learn</h1>
            <p className="text-xs text-gray-500">Master the command line</p>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="hidden sm:flex items-center gap-3 bg-gray-800/50 px-4 py-2 rounded-full">
          <BookOpen className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-300">
            Module <span className="font-medium text-white">{currentModule}</span>
            <span className="text-gray-500"> of {totalModules}</span>
          </span>
          <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
              style={{ width: `${(currentModule / totalModules) * 100}%` }}
            />
          </div>
        </div>

        {/* User Stats */}
        <div className="flex items-center gap-4">
          {/* XP Display */}
          <div className="flex items-center gap-2 bg-gray-800/50 px-3 py-1.5 rounded-lg">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-medium text-amber-400">{xp.toLocaleString()} XP</span>
          </div>

          {/* Streak Display */}
          <div className="flex items-center gap-2 bg-gray-800/50 px-3 py-1.5 rounded-lg">
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="text-sm font-medium text-orange-400">{streak} day streak</span>
          </div>
        </div>
      </div>

      {/* Mobile Progress - visible only on small screens */}
      <div className="sm:hidden mt-3 flex items-center gap-3">
        <span className="text-xs text-gray-400">Module {currentModule} of {totalModules}</span>
        <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
            style={{ width: `${(currentModule / totalModules) * 100}%` }}
          />
        </div>
      </div>
    </header>
  );
};

export default Header;

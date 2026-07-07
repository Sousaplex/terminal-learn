import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  Play,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Clock,
  BookOpen,
  Target,
  Terminal,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import type { Lesson, LessonContent } from '../../types';
import type { FileSystem } from '../../lib/filesystem/FileSystem';

interface LessonPanelProps {
  lesson: Lesson;
  onComplete: (lessonId: string) => void;
  isCompleted: boolean;
  filesystem: FileSystem;
  previousFilesystem: FileSystem;

  commandHistory: string[];
  lastCommand: string;
}

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'beginner':
      return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'intermediate':
      return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'advanced':
      return 'bg-rose-100 text-rose-700 border-rose-200';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

const getContentTypeStyles = (type: string) => {
  switch (type) {
    case 'tip':
      return 'bg-blue-50 border-l-4 border-blue-400 text-blue-900';
    case 'warning':
      return 'bg-amber-50 border-l-4 border-amber-400 text-amber-900';
    case 'code':
      return 'bg-gray-900 text-gray-100';
    case 'command':
      return 'bg-gray-800 text-emerald-400 font-mono';
    case 'output':
      return 'bg-gray-100 text-gray-600 font-mono text-sm';
    default:
      return 'text-gray-700';
  }
};

const getContentTypeIcon = (type: string) => {
  switch (type) {
    case 'tip':
      return <Lightbulb className="w-4 h-4 text-blue-500" />;
    case 'warning':
      return <Target className="w-4 h-4 text-amber-500" />;
    default:
      return null;
  }
};

const CodeBlock: React.FC<{ content: string; language?: string }> = ({
  content,
  language,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group">
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleCopy}
          className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 hover:text-white transition-colors"
          title="Copy to clipboard"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
      {language && (
        <div className="absolute top-2 left-3 text-xs text-gray-500 font-medium">
          {language}
        </div>
      )}
      <pre className={`p-4 pt-8 rounded-lg overflow-x-auto ${language ? 'pt-8' : ''}`}>
        <code className="text-sm font-mono">{content}</code>
      </pre>
    </div>
  );
};

const LessonContentBlock: React.FC<{ content: LessonContent }> = ({ content }) => {
  const styles = getContentTypeStyles(content.type);
  const icon = getContentTypeIcon(content.type);

  if (content.type === 'code' || content.type === 'command') {
    return (
      <div className="my-4">
        <CodeBlock
          content={content.content}
          language={content.metadata?.language}
        />
      </div>
    );
  }

  if (content.type === 'output') {
    return (
      <div className={`my-4 p-3 rounded-lg ${styles}`}>
        <pre className="text-sm whitespace-pre-wrap">{content.content}</pre>
      </div>
    );
  }

  return (
    <div className={`my-4 p-4 rounded-lg ${styles}`}>
      {icon && (
        <div className="flex items-center gap-2 mb-2">
          {icon}
          <span className="text-xs font-semibold uppercase tracking-wide">
            {content.type}
          </span>
        </div>
      )}
      <div className="prose prose-sm max-w-none">
        <p className="whitespace-pre-wrap leading-relaxed">{content.content}</p>
      </div>
    </div>
  );
};

export const LessonPanel: React.FC<LessonPanelProps> = ({
  lesson,
  onComplete,
  isCompleted,
  filesystem,
  previousFilesystem,
  commandHistory,
  lastCommand,
}) => {
  const [showHints, setShowHints] = useState(false);
  const [expandedHints, setExpandedHints] = useState<number[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  // Auto-validate when lastCommand changes (show success but don't auto-advance)
  const [isExerciseSatisfied, setIsExerciseSatisfied] = useState(false);

  // Run a lesson validator defensively: a validator that throws (e.g. reading a
  // path that doesn't exist yet) must be treated as "not complete", never crash.
  const safeValidate = useCallback(() => {
    try {
      return lesson.exercise.validate({
        lastCommand,
        filesystem,
        previousFilesystem,
        commandHistory,
      });
    } catch (err) {
      console.error('Lesson validator threw:', err);
      return { success: false } as ReturnType<typeof lesson.exercise.validate>;
    }
  }, [lesson, lastCommand, filesystem, previousFilesystem, commandHistory]);

  useEffect(() => {
    if (isCompleted || !lastCommand || isExerciseSatisfied) return;

    const result = safeValidate();

    if (result.success) {
      setIsExerciseSatisfied(true);
      setValidationError(null);
    }
  }, [safeValidate, lastCommand, isCompleted, isExerciseSatisfied]);

  const toggleHint = (index: number) => {
    setExpandedHints((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Lesson Header - Fixed */}
      <div className="px-6 py-5 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Lesson {lesson.order}
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" />
                  Completed
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-gray-900">{lesson.title}</h1>
            <p className="text-gray-600 mt-1 text-sm">{lesson.description}</p>
          </div>
          <span
            className={`text-xs px-3 py-1 rounded-full border font-medium capitalize ${getDifficultyColor(
              lesson.difficulty
            )}`}
          >
            {lesson.difficulty}
          </span>
        </div>

        {/* Lesson Meta */}
        <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span>{lesson.estimatedTime} min</span>
          </div>
          <div className="flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            <span>{lesson.content.length} sections</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Terminal className="w-4 h-4" />
            <span>Hands-on exercise</span>
          </div>
        </div>
      </div>

      {/* Lesson Content - Scrollable */}
      <div className="flex-1 overflow-y-auto px-6 py-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
        {/* Content Sections */}
        <div className="space-y-2">
          {lesson.content.map((content, index) => (
            <LessonContentBlock key={index} content={content} />
          ))}
        </div>

        {/* Exercise Section */}
        <div className="mt-8 bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 bg-gray-100 border-b border-gray-200 flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-600" />
            <h3 className="font-semibold text-gray-900">Exercise</h3>
          </div>
          <div className="p-4">
            <h4 className="font-medium text-gray-900 mb-2">
              {lesson.exercise.title}
            </h4>
            <p className="text-sm text-gray-600 mb-4">
              {lesson.exercise.objective}
            </p>
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              <p className="text-xs text-emerald-800">
                <strong>Task:</strong> Use the terminal on the right to complete
                this exercise. Type your commands and press Enter.
              </p>
            </div>
          </div>
        </div>

        {/* Hints Section */}
        {lesson.exercise.hints.length > 0 && (
          <div className="mt-6 mb-4">
            <button
              onClick={() => setShowHints(!showHints)}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              <Lightbulb className="w-4 h-4" />
              <span className="font-medium">Hints</span>
              {showHints ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showHints && (
              <div className="mt-3 space-y-2">
                {lesson.exercise.hints.map((hint, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg overflow-hidden"
                  >
                    <button
                      onClick={() => toggleHint(index)}
                      className="w-full flex items-center justify-between px-4 py-2 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
                    >
                      <span className="text-sm font-medium text-gray-700">
                        Hint {index + 1}
                      </span>
                      {expandedHints.includes(index) ? (
                        <ChevronUp className="w-4 h-4 text-gray-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                      )}
                    </button>
                    {expandedHints.includes(index) && (
                      <div className="px-4 py-3 bg-white">
                        <p className="text-sm text-gray-600">{hint}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Action - Fixed */}
      <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex-shrink-0 space-y-3">
        {validationError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-red-800 font-medium">Exercise not complete</p>
              <p className="text-sm text-red-600">{validationError}</p>
            </div>
          </div>
        )}
        {/* Success message when exercise is satisfied */}
        {isExerciseSatisfied && !isCompleted && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-start gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-emerald-800 font-medium">Exercise completed!</p>
              <p className="text-sm text-emerald-600">Great job! Click continue to move to the next lesson.</p>
            </div>
          </div>
        )}
        
        <button
          onClick={() => {
            if (isCompleted) return;
            
            // If already satisfied, just complete the lesson
            if (isExerciseSatisfied) {
              onComplete(lesson.id);
              return;
            }
            
            setIsValidating(true);
            setValidationError(null);

            const result = safeValidate();

            if (result.success) {
              onComplete(lesson.id);
              setValidationError(null);
            } else {
              setValidationError(result.message || result.hint || 'Exercise requirements not met. Please try again.');
            }
            setIsValidating(false);
          }}
          disabled={isCompleted || isValidating}
          className={`
            w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg
            font-medium transition-all duration-200
            ${
              isCompleted
                ? 'bg-emerald-100 text-emerald-700 cursor-default'
                : isExerciseSatisfied
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow'
                : isValidating
                ? 'bg-gray-400 text-white cursor-wait'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow'
            }
          `}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 className="w-5 h-5" />
              Lesson Completed
            </>
          ) : isValidating ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Validating...
            </>
          ) : isExerciseSatisfied ? (
            <>
              <CheckCircle2 className="w-5 h-5" />
              Continue →
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              Mark as Complete
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default LessonPanel;

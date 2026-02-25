import type { TerminalLine as TerminalLineType } from './types';

interface TerminalLineProps {
  line: TerminalLineType;
}

export const TerminalLine: React.FC<TerminalLineProps> = ({ line }) => {
  const getLineColor = (type: TerminalLineType['type']) => {
    switch (type) {
      case 'prompt':
        return 'text-green-400';
      case 'input':
        return 'text-gray-300';
      case 'output':
        return 'text-gray-300';
      case 'error':
        return 'text-red-400';
      default:
        return 'text-gray-300';
    }
  };

  return (
    <div className={`font-mono text-sm ${getLineColor(line.type)}`}>
      {line.content}
    </div>
  );
};

export default TerminalLine;

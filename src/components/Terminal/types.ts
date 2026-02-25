export interface TerminalLine {
  id: string;
  type: 'prompt' | 'input' | 'output' | 'error' | 'system';
  content: string;
  timestamp?: Date;
  isCode?: boolean;
  className?: string;
}

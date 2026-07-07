# Terminal Learn

An interactive web application for learning terminal commands and shell navigation. Built with React, TypeScript, and Tailwind CSS.

![Terminal Learn Screenshot](https://via.placeholder.com/800x400?text=Terminal+Learn+Screenshot)

## Features

- **Interactive Terminal Simulator** - Practice real terminal commands in a safe, browser-based environment
- **Structured Learning Modules** - 6 comprehensive modules covering:
  1. Navigation (`pwd`, `cd`, `ls`)
  2. File Management (`mkdir`, `touch`, `cp`, `mv`, `rm`)
  3. Reading & Writing Files (`cat`, `echo`, output redirection)
  4. Combining Commands (pipes, chaining, advanced navigation)
  5. Package Managers (`brew`, `npm`)
  6. Shell Environment (`export`, environment variables)
- **Guided Lessons** - Step-by-step tutorials with built-in exercises
- **Random Practice Exercises** - Generate unlimited practice problems
- **File Explorer Visualization** - See your virtual filesystem in a tree view
- **Progress Tracking** - XP system, streaks, and lesson completion tracking
- **Auto-completion** - Tab completion for commands and paths
- **Command History** - Navigate previous commands with arrow keys
- **Mobile Responsive** - Learn on any device

## Supported Commands

- Navigation: `pwd`, `cd`, `ls`, `open`
- File Management: `mkdir`, `touch`, `cp`, `mv`, `rm`, `rmdir`
- File Reading: `cat`
- Text Processing: `grep`, `wc`, `head`, `tail`, `sort`, `uniq`
- Output: `echo`, `clear`
- Help: `help`
- Package Managers: `brew`, `npm`
- Environment: `export`

### Combining commands

The shell supports sequencing and piping:

- `cmd1 ; cmd2` — run commands in sequence
- `cmd1 && cmd2` — run `cmd2` only if `cmd1` succeeds
- `cmd1 || cmd2` — run `cmd2` only if `cmd1` fails
- `cmd1 | cmd2` — pipe `cmd1`'s output into `cmd2` (e.g. `ls | grep .txt`, `cat log.txt | wc -l`)
- `cmd > file` / `cmd >> file` — redirect output (overwrite / append)

## Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Vite** - Build tool
- **Framer Motion** - Animations
- **Lucide React** - Icons

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Clone the repository
git clone https://github.com/Sousaplex/terminal-learn.git
cd terminal-learn

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Usage

1. **Start with Lessons** - Select a module from the sidebar and follow the guided instructions
2. **Practice in Terminal** - Type commands in the terminal panel to complete exercises
3. **Watch the File Explorer** - Visualize how your commands affect the filesystem
4. **Track Progress** - Complete lessons to earn XP and build your streak
5. **Random Exercises** - Switch to "Random Exercises" mode for extra practice

## Project Structure

```
src/
├── components/
│   ├── Exercises/      # Exercise panel components
│   ├── Layout/         # Header, Sidebar
│   ├── Lessons/        # Lesson panel components
│   └── Terminal/       # Terminal and File Explorer
├── hooks/
│   └── useTerminal.ts  # Terminal state management
├── lib/
│   ├── commands/       # Terminal command implementations
│   ├── exercises/      # Exercise generation logic
│   ├── filesystem/     # Virtual filesystem
│   └── lessons/        # Lesson content modules
├── types/
│   └── index.ts        # TypeScript type definitions
└── App.tsx             # Main application component
```

## License

MIT License - feel free to use this for your own learning or teaching!

---

Built with ❤️ for terminal learners everywhere.

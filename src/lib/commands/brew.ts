/**
 * Brew Command - Homebrew Package Manager (macOS/Linux)
 * 
 * Simulates Homebrew for learning package management on macOS
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'brew',
  description: 'Homebrew - The missing package manager for macOS',
  usage: 'brew <command> [formula]',
  examples: [
    'brew install node        # Install a package',
    'brew install git         # Install git',
    'brew list                # List installed packages',
    'brew search node         # Search for packages',
  ],
};

// Module-level Set to track installed packages across calls
const DEFAULT_INSTALLED = ['node', 'git', 'wget', 'tree'];
const installedPackages = new Set<string>(DEFAULT_INSTALLED);

/**
 * Reset the simulated brew state back to defaults. Called when the virtual
 * filesystem is reset (new lesson/exercise) so "installed" packages don't
 * leak across lessons.
 */
export function resetState(): void {
  installedPackages.clear();
  for (const pkg of DEFAULT_INSTALLED) installedPackages.add(pkg);
}

// Simulated formula database
const SIMULATED_FORMULAS: Record<string, { version: string; description: string; size: string }> = {
  'node': {
    version: '20.10.0',
    description: 'Platform built on Chrome\'s JavaScript runtime',
    size: '85.2 MB',
  },
  'git': {
    version: '2.43.0',
    description: 'Distributed revision control system',
    size: '18.5 MB',
  },
  'python': {
    version: '3.12.1',
    description: 'Interpreted, interactive, object-oriented programming language',
    size: '124.3 MB',
  },
  'nginx': {
    version: '1.24.0',
    description: 'HTTP(S) server and reverse proxy',
    size: '2.1 MB',
  },
  'mysql': {
    version: '8.2.0',
    description: 'Open source relational database management system',
    size: '156.8 MB',
  },
  'redis': {
    version: '7.2.3',
    description: 'Persistent key-value database, with built-in net interface',
    size: '1.8 MB',
  },
  'docker': {
    version: '24.0.7',
    description: 'Pack, ship and run any application as a lightweight container',
    size: '245.6 MB',
  },
  'vim': {
    version: '9.0.2100',
    description: 'Vi \'workalike\' with many additional features',
    size: '12.4 MB',
  },
  'tree': {
    version: '2.1.1',
    description: 'Display directories as trees',
    size: '0.5 MB',
  },
  'wget': {
    version: '1.21.4',
    description: 'Internet file retriever',
    size: '1.2 MB',
  },
};

export function execute(context: CommandContext): CommandResult {
  const { args } = context;

  if (args.length === 0) {
    return {
      output: `Example usage:
  brew search [TEXT|/REGEX/]
  brew info [FORMULA...]
  brew install FORMULA...
  brew update
  brew upgrade [FORMULA...]
  brew uninstall FORMULA...
  brew list [FORMULA...]

See 'brew help' for more commands.`,
      exitCode: 0,
    };
  }

  const command = args[0];

  switch (command) {
    case 'install':
      return handleInstall(args);
    
    case 'search':
      return handleSearch(args);
    
    case 'list':
    case 'ls':
      return handleList();
    
    case 'info':
      return handleInfo(args);
    
    case 'update':
      return handleUpdate();
    
    case 'upgrade':
      return handleUpgrade(args);
    
    case 'uninstall':
    case 'remove':
    case 'rm':
      return handleUninstall(args);
    
    case 'doctor':
      return {
        output: 'Your system is ready to brew. ✓',
        exitCode: 0,
      };
    
    case '--version':
      return {
        output: 'Homebrew 4.2.0',
        exitCode: 0,
      };
    
    default:
      return {
        output: `brew: unknown command "${command}"`,
        error: true,
        exitCode: 1,
      };
  }
}

function handleInstall(args: string[]): CommandResult {
  const formula = args[1];

  if (!formula) {
    return {
      output: 'brew: No formula specified\n\nUsage: brew install <formula>',
      error: true,
      exitCode: 1,
    };
  }

  const info = SIMULATED_FORMULAS[formula];

  if (!info) {
    return {
      output: `Error: ${formula} not found in simulated Homebrew repository.\n\nTry: brew search ${formula}`,
      error: true,
      exitCode: 1,
    };
  }

  // Check if already installed
  if (installedPackages.has(formula)) {
    return {
      output: `Warning: ${formula} ${info.version} is already installed and up-to-date.`,
      exitCode: 0,
    };
  }

  // Add to installed packages
  installedPackages.add(formula);

  return {
    output: `==> Downloading https://homebrew.bintray.com/bottles/${formula}-${info.version}.catalina.bottle.tar.gz
==> Downloading from https://ghcr.io/v2/homebrew/core/${formula}/blobs/sha256:...
######################################################################## 100.0%
==> Pouring ${formula}-${info.version}.catalina.bottle.tar.gz
🍺  ${formula} ${info.version} is installed! (${info.size})
==> Summary
🍺  /usr/local/Cellar/${formula}/${info.version}: 145 files, ${info.size}`,
    exitCode: 0,
  };
}

function handleSearch(args: string[]): CommandResult {
  const query = args[1];

  if (!query) {
    const formulas = Object.keys(SIMULATED_FORMULAS);
    return {
      output: `==> Formulae (${formulas.length} available)
${formulas.join('  ')}
\nUse 'brew search <term>' to search for specific packages.`,
      exitCode: 0,
    };
  }

  const matches = Object.keys(SIMULATED_FORMULAS).filter(f => 
    f.toLowerCase().includes(query.toLowerCase())
  );

  if (matches.length === 0) {
    return {
      output: `No matches found for "${query}" in simulated repository.`,
      exitCode: 0,
    };
  }

  return {
    output: `==> Formulae
${matches.join('  ')}`,
    exitCode: 0,
  };
}

function handleList(): CommandResult {
  // Use the module-level Set to track installed packages
  const installed = Array.from(installedPackages).sort();
  
  if (installed.length === 0) {
    return {
      output: 'No installed formulae.',
      exitCode: 0,
    };
  }
  
  return {
    output: `==> Installed Formulae (${installed.length})
${installed.map(pkg => {
  const info = SIMULATED_FORMULAS[pkg];
  return info ? `${pkg} ${info.version}` : pkg;
    }).join('\n')}`,
    exitCode: 0,
  };
}

function handleInfo(args: string[]): CommandResult {
  const formula = args[1];

  if (!formula) {
    return {
      output: 'brew: No formula specified\n\nUsage: brew info <formula>',
      error: true,
      exitCode: 1,
    };
  }

  const info = SIMULATED_FORMULAS[formula];

  if (!info) {
    return {
      output: `Error: No available formula with the name "${formula}".`,
      error: true,
      exitCode: 1,
    };
  }

  const isInstalled = installedPackages.has(formula);
  
  return {
    output: `${formula}: stable ${info.version}
${info.description}
https://${formula}.org/
${isInstalled ? `Installed
/usr/local/Cellar/${formula}/${info.version} (145 files, ${info.size})` : 'Not installed'}
From: https://github.com/Homebrew/homebrew-core/blob/HEAD/Formula/${formula[0]}/${formula}.rb
==> Dependencies
Build: pkg-config ✓
Required: openssl@3 ✓
==> Analytics
install: 12,345 (30 days), 456,789 (90 days), 12,345,678 (365 days)`,
    exitCode: 0,
  };
}

function handleUpdate(): CommandResult {
  return {
    output: `==> Updating Homebrew...
Updated Homebrew from 4.1.0 to 4.2.0.
==> Updated Formulae
Updated 15 formulae.\n\nHomebrew is up to date! 🍺`,
    exitCode: 0,
  };
}

function handleUpgrade(args: string[]): CommandResult {
  const formula = args[1];

  if (!formula) {
    return {
      output: `==> Upgrading 4 outdated packages:
node 18.0.0 -> 20.10.0
git 2.40.0 -> 2.43.0
wget 1.21.0 -> 1.21.4
tree 2.0.0 -> 2.1.1

==> Upgrading node
==> Downloading https://homebrew.bintray.com/bottles/node-20.10.0.catalina.bottle.tar.gz
🍺  node upgraded!

All packages upgraded! 🎉`,
      exitCode: 0,
    };
  }

  const info = SIMULATED_FORMULAS[formula];
  
  if (!info) {
    return {
      output: `Error: ${formula} not installed`,
      error: true,
      exitCode: 1,
    };
  }

  return {
    output: `==> Upgrading ${formula}
==> Downloading https://homebrew.bintray.com/bottles/${formula}-${info.version}.catalina.bottle.tar.gz
🍺  ${formula} ${info.version} is upgraded!`,
    exitCode: 0,
  };
}

function handleUninstall(args: string[]): CommandResult {
  const formula = args[1];

  if (!formula) {
    return {
      output: 'brew: No formula specified\n\nUsage: brew uninstall <formula>',
      error: true,
      exitCode: 1,
    };
  }

  // Check if installed before removing
  if (!installedPackages.has(formula)) {
    return {
      output: `Error: No such keg: /usr/local/Cellar/${formula}`,
      error: true,
      exitCode: 1,
    };
  }

  // Remove from installed packages
  installedPackages.delete(formula);

  return {
    output: `Uninstalling ${formula}... 🗑️
==> Backing up keg... (this may take a while)
==> Purging files...
🍺  ${formula} has been uninstalled!`,
    exitCode: 0,
  };
}

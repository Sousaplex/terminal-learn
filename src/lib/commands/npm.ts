/**
 * NPM Command - Node Package Manager
 * 
 * Simulates npm commands for learning package management
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'npm',
  description: 'Node Package Manager - manage JavaScript packages',
  usage: 'npm <command> [options]',
  examples: [
    'npm init -y              # Initialize a new project',
    'npm install react        # Install a package',
    'npm install              # Install all dependencies',
    'npm run dev              # Run a script',
    'npm run build            # Build the project',
  ],
};

// Simulated package database
const SIMULATED_PACKAGES: Record<string, { version: string; description: string; deps: string[] }> = {
  'react': {
    version: '18.2.0',
    description: 'A JavaScript library for building user interfaces',
    deps: ['loose-envify', 'js-tokens'],
  },
  'react-dom': {
    version: '18.2.0',
    description: 'React package for working with the DOM',
    deps: ['react', 'scheduler'],
  },
  'typescript': {
    version: '5.3.0',
    description: 'TypeScript is a superset of JavaScript',
    deps: [],
  },
  'vite': {
    version: '5.0.0',
    description: 'Next generation frontend tooling',
    deps: ['esbuild', 'postcss', 'rollup'],
  },
  'eslint': {
    version: '8.55.0',
    description: 'An AST-based pattern checker for JavaScript',
    deps: ['@eslint/js', 'globals'],
  },
  'prettier': {
    version: '3.1.0',
    description: 'An opinionated code formatter',
    deps: [],
  },
  'axios': {
    version: '1.6.0',
    description: 'Promise based HTTP client for the browser and node.js',
    deps: ['follow-redirects', 'form-data'],
  },
  'lodash': {
    version: '4.17.21',
    description: 'A modern JavaScript utility library',
    deps: [],
  },
};

export function execute(context: CommandContext): CommandResult {
  const { args, fs, environment } = context;

  if (args.length === 0) {
    return {
      output: `Usage: npm <command>

where <command> is one of:
    init, install, run, start, build, test

npm init -y        Initialize a new project
npm install <pkg>  Install a package
npm install        Install all dependencies from package.json
npm run <script>   Run a script from package.json
npm start          Run the start script`,
      exitCode: 0,
    };
  }

  const command = args[0];

  switch (command) {
    case 'init':
      return handleInit(fs, environment, args);
    
    case 'install':
    case 'i':
      return handleInstall(fs, environment, args);
    
    case 'run':
      return handleRun(fs, environment, args);
    
    case 'start':
      return handleRun(fs, environment, ['run', 'start']);
    
    case 'build':
      return handleRun(fs, environment, ['run', 'build']);
    
    case 'test':
      return handleRun(fs, environment, ['run', 'test']);
    
    default:
      return {
        output: `npm ERR! Unknown command: "${command}"`,
        error: true,
        exitCode: 1,
      };
  }
}

function handleInit(fs: CommandContext['fs'], environment: CommandContext['environment'], args: string[]): CommandResult {
  const useDefaults = args.includes('-y') || args.includes('--yes');
  const packageJsonPath = `${environment.cwd}/package.json`;

  // Check if package.json already exists
  if (fs.exists(packageJsonPath)) {
    return {
      output: 'npm WARN init package.json already exists!',
      exitCode: 0,
    };
  }

  const packageJson = {
    name: 'my-project',
    version: '1.0.0',
    description: '',
    main: 'index.js',
    scripts: {
      test: 'echo "Error: no test specified" && exit 1',
      dev: 'vite',
      build: 'vite build',
      start: 'node index.js',
    },
    keywords: [],
    author: '',
    license: 'ISC',
    dependencies: {},
    devDependencies: {},
  };

  fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2));

  return {
    output: useDefaults 
      ? `Wrote to ${packageJsonPath}:

${JSON.stringify(packageJson, null, 2)}

Initialized a new npm project! 🎉`
      : `This utility will walk you through creating a package.json file.
(Using defaults for this simulation...)

Wrote to ${packageJsonPath}

Initialized a new npm project! 🎉`,
    exitCode: 0,
  };
}

function handleInstall(fs: CommandContext['fs'], environment: CommandContext['environment'], args: string[]): CommandResult {
  const packageName = args[1];

  if (!packageName) {
    // Install all dependencies from package.json
    const packageJsonPath = `${environment.cwd}/package.json`;
    
    if (!fs.exists(packageJsonPath)) {
      return {
        output: 'npm ERR! Could not find package.json',
        error: true,
        exitCode: 1,
      };
    }

    try {
      const content = fs.readFile(packageJsonPath);
      const pkg = JSON.parse(content || '{}');
      const deps = Object.keys(pkg.dependencies || {});
      const devDeps = Object.keys(pkg.devDependencies || {});
      const allDeps = [...deps, ...devDeps];

      if (allDeps.length === 0) {
        return {
          output: 'up to date in 0.5s\nfound 0 vulnerabilities',
          exitCode: 0,
        };
      }

      // Create node_modules directory
      const nodeModulesPath = `${environment.cwd}/node_modules`;
      if (!fs.exists(nodeModulesPath)) {
        fs.createDirectory(nodeModulesPath);
      }

      let output = `added ${allDeps.length} packages in 2s\n\n`;
      
      for (const dep of allDeps) {
        const pkgInfo = SIMULATED_PACKAGES[dep];
        if (pkgInfo) {
          const depPath = `${nodeModulesPath}/${dep}`;
          fs.createDirectory(depPath);
          fs.writeFile(`${depPath}/package.json`, JSON.stringify({
            name: dep,
            version: pkgInfo.version,
          }, null, 2));
          output += `+ ${dep}@${pkgInfo.version}\n`;
        }
      }

      output += '\nfound 0 vulnerabilities';

      return {
        output,
        exitCode: 0,
      };
    } catch {
      return {
        output: 'npm ERR! Error reading package.json',
        error: true,
        exitCode: 1,
      };
    }
  }

  // Install specific package
  const pkgInfo = SIMULATED_PACKAGES[packageName];
  
  if (!pkgInfo) {
    return {
      output: `npm ERR! 404 Not Found - Package '${packageName}' not found in simulated registry`,
      error: true,
      exitCode: 1,
    };
  }

  // Create node_modules directory if it doesn't exist
  const nodeModulesPath = `${environment.cwd}/node_modules`;
  if (!fs.exists(nodeModulesPath)) {
    fs.createDirectory(nodeModulesPath);
  }

  // Create package directory
  const pkgPath = `${nodeModulesPath}/${packageName}`;
  fs.createDirectory(pkgPath);
  fs.writeFile(`${pkgPath}/package.json`, JSON.stringify({
    name: packageName,
    version: pkgInfo.version,
    description: pkgInfo.description,
  }, null, 2));

  // Update package.json dependencies
  const packageJsonPath = `${environment.cwd}/package.json`;
  if (fs.exists(packageJsonPath)) {
    try {
      const content = fs.readFile(packageJsonPath);
      const pkg = JSON.parse(content || '{}');
      pkg.dependencies = pkg.dependencies || {};
      
      // Check if already installed
      const existingVersion = pkg.dependencies[packageName];
      if (existingVersion) {
        const existingClean = existingVersion.replace('^', '');
        if (existingClean === pkgInfo.version) {
          // Same version, skip update
          return {
            output: `up to date, audited ${1 + pkgInfo.deps.length} packages in 800ms

${packageName}@${pkgInfo.version} already installed

found 0 vulnerabilities`,
            exitCode: 0,
          };
        }
        // Different version - will update
      }
      
      pkg.dependencies[packageName] = `^${pkgInfo.version}`;
      fs.writeFile(packageJsonPath, JSON.stringify(pkg, null, 2));
    } catch {
      // Ignore errors
    }
  }

  return {
    output: `added ${1 + pkgInfo.deps.length} packages in 1.2s

+ ${packageName}@${pkgInfo.version}
${pkgInfo.deps.map(d => `  └── ${d}@latest`).join('\n')}

found 0 vulnerabilities`,
    exitCode: 0,
  };
}

function handleRun(fs: CommandContext['fs'], environment: CommandContext['environment'], args: string[]): CommandResult {
  const scriptName = args[1];

  if (!scriptName) {
    return {
      output: 'npm ERR! Missing script name\n\nUsage: npm run <script>',
      error: true,
      exitCode: 1,
    };
  }

  const packageJsonPath = `${environment.cwd}/package.json`;
  
  if (!fs.exists(packageJsonPath)) {
    return {
      output: `npm ERR! Missing script: "${scriptName}"\n\nTo see a list of scripts, run:\n  npm run`,
      error: true,
      exitCode: 1,
    };
  }

  try {
    const content = fs.readFile(packageJsonPath);
    const pkg = JSON.parse(content || '{}');
    const scripts = pkg.scripts || {};

    if (!scripts[scriptName]) {
      return {
        output: `npm ERR! Missing script: "${scriptName}"\n\nAvailable scripts:\n${Object.keys(scripts).map(s => `  ${s}\n    ${scripts[s]}`).join('\n')}`,
        error: true,
        exitCode: 1,
      };
    }

    const command = scripts[scriptName];

    // Simulate running the script
    switch (scriptName) {
      case 'dev':
        return {
          output: `> ${pkg.name}@${pkg.version} dev
> ${command}

  VITE v5.0.0  ready in 312 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose

  (Press Ctrl+C to stop)`,
          exitCode: 0,
        };
      
      case 'build':
        return {
          output: `> ${pkg.name}@${pkg.version} build
> ${command}

vite v5.0.0 building for production...
✓ 42 modules transformed.
dist/                     0.05 kB │ gzip: 0.07 kB
dist/assets/index-*.js    142.56 kB │ gzip: 45.12 kB
✓ built in 1.23s

Build complete! 🎉`,
          exitCode: 0,
        };
      
      case 'start':
        return {
          output: `> ${pkg.name}@${pkg.version} start
> ${command}

Server running on http://localhost:3000
Ready for connections! 🚀`,
          exitCode: 0,
        };
      
      case 'test':
        return {
          output: `> ${pkg.name}@${pkg.version} test
> ${command}

PASS  ./test.js
✓ All tests passed (3/3)

Test Suites: 1 passed, 1 total
Tests:       3 passed, 3 total`,
          exitCode: 0,
        };
      
      default:
        return {
          output: `> ${pkg.name}@${pkg.version} ${scriptName}
> ${command}

Script executed successfully! ✓`,
          exitCode: 0,
        };
    }
  } catch {
    return {
      output: 'npm ERR! Error reading package.json',
      error: true,
      exitCode: 1,
    };
  }
}

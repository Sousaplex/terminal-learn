/**
 * Virtual Filesystem Implementation for Terminal Simulator
 * 
 * Provides an in-memory file tree with support for:
 * - Files and directories
 * - Path resolution (absolute and relative)
 * - CRUD operations
 * - Copy, move, delete operations
 * - Basic permission tracking
 */

export type NodeType = 'file' | 'directory';

export interface FileNode {
  name: string;
  type: NodeType;
  content: string;
  children: Map<string, FileNode>;
  parent: DirectoryNode | null;
  permissions: string;
  owner: string;
  group: string;
  created: Date;
  modified: Date;
}

export interface DirectoryNode extends FileNode {
  type: 'directory';
}

export interface RegularFileNode extends FileNode {
  type: 'file';
}

/**
 * Shape of a node as stored in lesson/exercise starting-state literals and in
 * serialized filesystem snapshots (children are arrays, dates are optional).
 */
export interface SerializedNode {
  name: string;
  type: NodeType;
  content?: string;
  children?: SerializedNode[];
  permissions?: string;
  owner?: string;
  group?: string;
  size?: number;
  createdAt?: string | number | Date;
  modifiedAt?: string | number | Date;
}

// Default permissions
const DEFAULT_DIR_PERMISSIONS = 'rwxr-xr-x';
const DEFAULT_FILE_PERMISSIONS = 'rw-r--r--';
const DEFAULT_OWNER = 'user';
const DEFAULT_GROUP = 'user';

// Custom error classes for better error handling
export class FileSystemError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = 'FileSystemError';
    this.code = code;
  }
}

export class NotFoundError extends FileSystemError {
  constructor(path: string) {
    super(`${path}: No such file or directory`, 'ENOENT');
    this.name = 'NotFoundError';
  }
}

export class NotADirectoryError extends FileSystemError {
  constructor(path: string) {
    super(`${path}: Not a directory`, 'ENOTDIR');
    this.name = 'NotADirectoryError';
  }
}

export class IsADirectoryError extends FileSystemError {
  constructor(path: string) {
    super(`${path}: Is a directory`, 'EISDIR');
    this.name = 'IsADirectoryError';
  }
}

export class AlreadyExistsError extends FileSystemError {
  constructor(path: string) {
    super(`${path}: File exists`, 'EEXIST');
    this.name = 'AlreadyExistsError';
  }
}

export class NotEmptyError extends FileSystemError {
  constructor(path: string) {
    super(`${path}: Directory not empty`, 'ENOTEMPTY');
    this.name = 'NotEmptyError';
  }
}

export class PermissionDeniedError extends FileSystemError {
  constructor(path: string) {
    super(`${path}: Permission denied`, 'EACCES');
    this.name = 'PermissionDeniedError';
  }
}

/**
 * Virtual FileSystem class for browser-based terminal simulation
 */
export class FileSystem {
  private root: DirectoryNode;
  private _cwd: string = '/home/user';

  constructor() {
    this.root = this.createDirectoryNode('');
    this.root.parent = null;
    this.initializeDefaultStructure();
  }

  /**
   * Get current working directory (compatible with types interface)
   */
  get cwd(): string {
    return this._cwd;
  }

  /**
   * Set current working directory (internal use)
   */
  setCwd(path: string): void {
    this._cwd = path;
  }

  /**
   * Initialize the default filesystem structure with /home/user
   */
  private initializeDefaultStructure(): void {
    // Create standard Unix directory structure
    const bin = this.createDirectoryNode('bin');
    const etc = this.createDirectoryNode('etc');
    const home = this.createDirectoryNode('home');
    const tmp = this.createDirectoryNode('tmp');
    const usr = this.createDirectoryNode('usr');
    const varDir = this.createDirectoryNode('var');

    this.root.children.set('bin', bin);
    this.root.children.set('etc', etc);
    this.root.children.set('home', home);
    this.root.children.set('tmp', tmp);
    this.root.children.set('usr', usr);
    this.root.children.set('var', varDir);

    bin.parent = this.root;
    etc.parent = this.root;
    home.parent = this.root;
    tmp.parent = this.root;
    usr.parent = this.root;
    varDir.parent = this.root;

    // Create /var/log for log analysis lessons
    const logDir = this.createDirectoryNode('log');
    varDir.children.set('log', logDir);
    logDir.parent = varDir;

    // Add sample syslog file
    const syslog = this.createFileNode('syslog',
      'Jan 15 10:15:12 server kernel: [0.000000] Linux version 5.15.0\n' +
      'Jan 15 10:15:12 server kernel: [0.000000] Command line: BOOT_IMAGE=/boot/vmlinuz\n' +
      'Jan 15 10:15:12 server kernel: [0.000000] KERNEL supported cpus:\n' +
      'Jan 15 10:15:12 server CRON[5678]: (root) CMD (cd / && run-parts --report /etc/cron.hourly)\n' +
      'Jan 15 10:15:12 server sshd[1234]: Server listening on 0.0.0.0 port 22.\n' +
      'Jan 15 10:15:12 server systemd[1]: Starting system activity accounting tool...\n' +
      'Jan 15 10:15:12 server systemd[1]: Finished system activity accounting tool.\n'
    );
    logDir.children.set('syslog', syslog);
    syslog.parent = logDir;

    // Create /etc with some config files
    const hosts = this.createFileNode('hosts',
      '127.0.0.1 localhost\n' +
      '127.0.1.1 terminal-learn\n' +
      '\n' +
      '# The following lines are desirable for IPv6 capable hosts\n' +
      '::1     ip6-localhost ip6-loopback\n' +
      'fe00::0 ip6-localnet\n'
    );
    etc.children.set('hosts', hosts);
    hosts.parent = etc;

    // Create /home/user
    const user = this.createDirectoryNode('user');
    home.children.set('user', user);
    user.parent = home;

    // Create some sample directories in user's home
    const documents = this.createDirectoryNode('Documents');
    const downloads = this.createDirectoryNode('Downloads');
    const projects = this.createDirectoryNode('projects');

    user.children.set('Documents', documents);
    user.children.set('Downloads', downloads);
    user.children.set('projects', projects);

    documents.parent = user;
    downloads.parent = user;
    projects.parent = user;

    // Create a welcome file
    const welcomeFile = this.createFileNode('welcome.txt', 
      'Welcome to Terminal Learn!\n\n' +
      'This is a simulated terminal environment where you can practice\n' +
      'command line skills safely.\n\n' +
      'Try these commands to get started:\n' +
      '  ls          - List files in current directory\n' +
      '  pwd         - Print working directory\n' +
      '  cd <dir>    - Change directory\n' +
      '  cat <file>  - Display file contents\n' +
      '  help        - Show available commands\n'
    );
    user.children.set('welcome.txt', welcomeFile);
    welcomeFile.parent = user;

    // Add some sample content to documents
    const readme = this.createFileNode('README.md',
      '# My Documents\n\n' +
      'This folder contains my personal documents.\n'
    );
    documents.children.set('README.md', readme);
    readme.parent = documents;

    // Add a sample project
    const helloWorld = this.createFileNode('hello.js',
      '// A simple JavaScript program\n' +
      'console.log("Hello, World!");\n'
    );
    projects.children.set('hello.js', helloWorld);
    helloWorld.parent = projects;
  }

  /**
   * Create a new directory node
   */
  private createDirectoryNode(name: string): DirectoryNode {
    const now = new Date();
    return {
      name,
      type: 'directory',
      content: '',
      children: new Map<string, FileNode>(),
      parent: null,
      permissions: DEFAULT_DIR_PERMISSIONS,
      owner: DEFAULT_OWNER,
      group: DEFAULT_GROUP,
      created: now,
      modified: now,
    } as DirectoryNode;
  }

  /**
   * Create a new file node
   */
  private createFileNode(name: string, content: string = ''): RegularFileNode {
    const now = new Date();
    return {
      name,
      type: 'file',
      content,
      children: new Map<string, FileNode>(),
      parent: null,
      permissions: DEFAULT_FILE_PERMISSIONS,
      owner: DEFAULT_OWNER,
      group: DEFAULT_GROUP,
      created: now,
      modified: now,
    } as RegularFileNode;
  }

  /**
   * Split a path into its components
   */
  private splitPath(path: string): string[] {
    return path.split('/').filter(segment => segment.length > 0);
  }

  /**
   * Resolve a relative or absolute path to an absolute path
   */
  resolvePath(path: string, cwd: string = '/home/user'): string {
    // Handle empty path
    if (!path || path === '') {
      return cwd;
    }

    // Handle absolute paths
    if (path.startsWith('/')) {
      return this.normalizePath(path);
    }

    // Handle relative paths
    // Handle special cases
    if (path === '.') {
      return cwd;
    }

    if (path === '..') {
      return this.getParentPath(cwd);
    }

    // Combine cwd with relative path
    const combined = cwd.endsWith('/') ? cwd + path : cwd + '/' + path;
    return this.normalizePath(combined);
  }

  /**
   * Normalize a path (resolve . and .. segments)
   */
  private normalizePath(path: string): string {
    const segments = this.splitPath(path);
    const normalized: string[] = [];

    for (const segment of segments) {
      if (segment === '.') {
        // Current directory - skip
        continue;
      } else if (segment === '..') {
        // Parent directory - pop last segment if possible
        if (normalized.length > 0) {
          normalized.pop();
        }
      } else {
        normalized.push(segment);
      }
    }

    const result = '/' + normalized.join('/');
    return result === '/' ? result : result.replace(/\/$/, '');
  }

  /**
   * Get the parent directory path
   */
  private getParentPath(path: string): string {
    const normalized = this.normalizePath(path);
    if (normalized === '/') {
      return '/';
    }

    const lastSlash = normalized.lastIndexOf('/');
    if (lastSlash === 0) {
      return '/';
    }

    return normalized.substring(0, lastSlash);
  }

  /**
   * Get the node at the specified path
   * @throws {NotFoundError} if path doesn't exist
   */
  getNode(path: string): FileNode {
    const normalizedPath = this.normalizePath(path);

    if (normalizedPath === '/') {
      return this.root;
    }

    const segments = this.splitPath(normalizedPath);
    let current: FileNode = this.root;

    for (const segment of segments) {
      if (current.type !== 'directory') {
        throw new NotFoundError(path);
      }

      const child = current.children.get(segment);
      if (!child) {
        throw new NotFoundError(path);
      }

      current = child;
    }

    return current;
  }

  /**
   * Get a node at path, or null if it doesn't exist
   */
  getNodeOrNull(path: string): FileNode | null {
    try {
      return this.getNode(path);
    } catch {
      return null;
    }
  }

  /**
   * Check if a path exists
   */
  exists(path: string): boolean {
    return this.getNodeOrNull(path) !== null;
  }

  /**
   * Check if a path is a directory
   * @throws {NotFoundError} if path doesn't exist
   */
  isDirectory(path: string): boolean {
    const node = this.getNode(path);
    return node.type === 'directory';
  }

  /**
   * Check if a path is a file
   * @throws {NotFoundError} if path doesn't exist
   */
  isFile(path: string): boolean {
    const node = this.getNode(path);
    return node.type === 'file';
  }

  /**
   * Create a new file
   * @throws {NotFoundError} if parent directory doesn't exist
   * @throws {NotADirectoryError} if parent path is not a directory
   * @throws {AlreadyExistsError} if file already exists
   */
  createFile(path: string, content: string = ''): RegularFileNode {
    const normalizedPath = this.normalizePath(path);
    const parentPath = this.getParentPath(normalizedPath);
    const fileName = this.getBaseName(normalizedPath);

    if (fileName === '') {
      throw new FileSystemError(`Invalid file name: ${path}`, 'EINVAL');
    }

    const parent = this.getNode(parentPath);

    if (parent.type !== 'directory') {
      throw new NotADirectoryError(parentPath);
    }

    if (parent.children.has(fileName)) {
      throw new AlreadyExistsError(normalizedPath);
    }

    const newFile = this.createFileNode(fileName, content) as RegularFileNode;
    newFile.parent = parent as DirectoryNode;
    parent.children.set(fileName, newFile as FileNode);
    parent.modified = new Date();

    return newFile;
  }

  /**
   * Create a new directory
   * @throws {NotFoundError} if parent directory doesn't exist
   * @throws {NotADirectoryError} if parent path is not a directory
   * @throws {AlreadyExistsError} if directory already exists
   */
  createDirectory(path: string): DirectoryNode {
    const normalizedPath = this.normalizePath(path);
    const parentPath = this.getParentPath(normalizedPath);
    const dirName = this.getBaseName(normalizedPath);

    if (dirName === '') {
      throw new FileSystemError(`Invalid directory name: ${path}`, 'EINVAL');
    }

    const parent = this.getNode(parentPath);

    if (parent.type !== 'directory') {
      throw new NotADirectoryError(parentPath);
    }

    if (parent.children.has(dirName)) {
      throw new AlreadyExistsError(normalizedPath);
    }

    const newDir = this.createDirectoryNode(dirName) as DirectoryNode;
    newDir.parent = parent as DirectoryNode;
    parent.children.set(dirName, newDir as FileNode);
    parent.modified = new Date();

    return newDir;
  }

  /**
   * Create directories recursively (mkdir -p behavior)
   */
  createDirectoryRecursive(path: string): DirectoryNode {
    const normalizedPath = this.normalizePath(path);
    const segments = this.splitPath(normalizedPath);
    let current: DirectoryNode = this.root;

    for (const segment of segments) {
      const existing = current.children.get(segment);
      
      if (existing) {
        if (existing.type !== 'directory') {
          throw new NotADirectoryError(this.getPathString(current) + '/' + segment);
        }
        current = existing as DirectoryNode;
      } else {
        const newDir = this.createDirectoryNode(segment);
        newDir.parent = current;
        current.children.set(segment, newDir);
        current.modified = new Date();
        current = newDir;
      }
    }

    return current;
  }

  /**
   * Read file content
   * @throws {NotFoundError} if file doesn't exist
   * @throws {IsADirectoryError} if path is a directory
   */
  readFile(path: string): string {
    const node = this.getNode(path);

    if (node.type === 'directory') {
      throw new IsADirectoryError(path);
    }

    return node.content;
  }

  /**
   * Write content to a file (creates if doesn't exist)
   * @throws {NotFoundError} if parent directory doesn't exist
   * @throws {NotADirectoryError} if parent path is not a directory
   * @throws {IsADirectoryError} if path is a directory
   */
  writeFile(path: string, content: string): RegularFileNode {
    const normalizedPath = this.normalizePath(path);

    try {
      const existingNode = this.getNode(normalizedPath);
      
      if (existingNode.type === 'directory') {
        throw new IsADirectoryError(normalizedPath);
      }

      // Update existing file
      existingNode.content = content;
      existingNode.modified = new Date();
      return existingNode as RegularFileNode;
    } catch (error) {
      if (error instanceof IsADirectoryError) {
        throw error;
      }
      // File doesn't exist, create it
      return this.createFile(normalizedPath, content);
    }
  }

  /**
   * Append content to a file (creates if doesn't exist)
   * @throws {NotFoundError} if parent directory doesn't exist
   * @throws {NotADirectoryError} if parent path is not a directory
   * @throws {IsADirectoryError} if path is a directory
   */
  appendFile(path: string, content: string): RegularFileNode {
    const normalizedPath = this.normalizePath(path);

    try {
      const existingNode = this.getNode(normalizedPath);
      
      if (existingNode.type === 'directory') {
        throw new IsADirectoryError(normalizedPath);
      }

      // Append to existing file
      existingNode.content += content;
      existingNode.modified = new Date();
      return existingNode as RegularFileNode;
    } catch (error) {
      if (error instanceof IsADirectoryError) {
        throw error;
      }
      // File doesn't exist, create it
      return this.createFile(normalizedPath, content);
    }
  }

  /**
   * Delete a file or directory
   * @param recursive - If true, delete directories with contents
   * @throws {NotFoundError} if path doesn't exist
   * @throws {NotEmptyError} if directory is not empty and recursive is false
   */
  deleteNode(path: string, recursive: boolean = false): void {
    const normalizedPath = this.normalizePath(path);

    if (normalizedPath === '/') {
      throw new FileSystemError('Cannot delete root directory', 'EPERM');
    }

    const node = this.getNode(normalizedPath);
    const parent = node.parent;

    if (!parent) {
      throw new FileSystemError('Cannot delete root directory', 'EPERM');
    }

    if (node.type === 'directory' && node.children.size > 0 && !recursive) {
      throw new NotEmptyError(normalizedPath);
    }

    parent.children.delete(node.name);
    parent.modified = new Date();
  }

  /**
   * Copy a file or directory to a new location
   * @throws {NotFoundError} if source doesn't exist
   * @throws {NotFoundError} if destination parent doesn't exist
   * @throws {NotADirectoryError} if destination parent is not a directory
   * @throws {AlreadyExistsError} if destination already exists (when overwrite is false)
   */
  copyNode(source: string, dest: string, overwrite: boolean = false): FileNode {
    const sourceNode = this.getNode(source);
    const destPath = this.normalizePath(dest);
    const destParentPath = this.getParentPath(destPath);
    const destName = this.getBaseName(destPath);

    const destParent = this.getNode(destParentPath);

    if (destParent.type !== 'directory') {
      throw new NotADirectoryError(destParentPath);
    }

    if (destParent.children.has(destName) && !overwrite) {
      throw new AlreadyExistsError(destPath);
    }

    // Remove existing destination if overwrite is true
    if (destParent.children.has(destName) && overwrite) {
      destParent.children.delete(destName);
    }

    // Deep copy the node
    const copiedNode = this.deepCopyNode(sourceNode, destName) as FileNode;
    copiedNode.parent = destParent as DirectoryNode;
    destParent.children.set(destName, copiedNode);
    destParent.modified = new Date();

    return copiedNode;
  }

  /**
   * Deep copy a node and all its children
   */
  private deepCopyNode(original: FileNode, newName: string): FileNode {
    const now = new Date();
    
    const copy: FileNode = {
      name: newName,
      type: original.type,
      content: original.content,
      children: new Map<string, FileNode>(),
      parent: null,
      permissions: original.permissions,
      owner: original.owner,
      group: original.group,
      created: now,
      modified: now,
    };

    if (original.type === 'directory') {
      for (const [childName, childNode] of original.children) {
        const childCopy = this.deepCopyNode(childNode, childName);
        childCopy.parent = copy as DirectoryNode;
        copy.children.set(childName, childCopy);
      }
    }

    return copy;
  }

  /**
   * Move/rename a file or directory
   * @throws {NotFoundError} if source doesn't exist
   * @throws {NotFoundError} if destination parent doesn't exist
   * @throws {NotADirectoryError} if destination parent is not a directory
   * @throws {AlreadyExistsError} if destination already exists
   */
  moveNode(source: string, dest: string): FileNode {
    const sourcePath = this.normalizePath(source);
    const destPath = this.normalizePath(dest);

    if (sourcePath === '/') {
      throw new FileSystemError('Cannot move root directory', 'EPERM');
    }

    const sourceNode = this.getNode(sourcePath);
    const sourceParent = sourceNode.parent;

    if (!sourceParent) {
      throw new FileSystemError('Cannot move root directory', 'EPERM');
    }

    const destParentPath = this.getParentPath(destPath);
    const destName = this.getBaseName(destPath);

    const destParent = this.getNode(destParentPath);

    if (destParent.type !== 'directory') {
      throw new NotADirectoryError(destParentPath);
    }

    // Check for moving into self or descendant (before touching the destination)
    if (this.isDescendantOrSelf(sourcePath, destPath)) {
      throw new FileSystemError('Cannot move directory into itself', 'EINVAL');
    }

    // If the destination already exists, real `mv` overwrites a regular file
    // (and an empty directory). It refuses to clobber a non-empty directory.
    const existingDest = destParent.children.get(destName);
    if (existingDest) {
      if (existingDest === sourceNode) {
        // Moving a file onto itself is a no-op.
        return sourceNode;
      }
      if (existingDest.type === 'directory' && existingDest.children.size > 0) {
        throw new FileSystemError(`Directory not empty: ${destPath}`, 'ENOTEMPTY');
      }
      destParent.children.delete(destName);
    }

    // Remove from source parent
    sourceParent.children.delete(sourceNode.name);
    sourceParent.modified = new Date();

    // Update node properties
    sourceNode.name = destName;
    sourceNode.parent = destParent as DirectoryNode;
    sourceNode.modified = new Date();

    // Add to destination parent
    destParent.children.set(destName, sourceNode);
    destParent.modified = new Date();

    return sourceNode;
  }

  /**
   * Check if a path is the same as or a descendant of another path
   */
  private isDescendantOrSelf(ancestorPath: string, testPath: string): boolean {
    const normalizedAncestor = this.normalizePath(ancestorPath);
    const normalizedTest = this.normalizePath(testPath);

    if (normalizedAncestor === normalizedTest) {
      return true;
    }

    // Check if testPath starts with ancestorPath + '/'
    const prefix = normalizedAncestor === '/' ? '/' : normalizedAncestor + '/';
    return normalizedTest.startsWith(prefix);
  }

  /**
   * List the contents of a directory
   * @throws {NotFoundError} if path doesn't exist
   * @throws {NotADirectoryError} if path is not a directory
   */
  listDirectory(path: string): FileNode[] {
    const node = this.getNode(path);

    if (node.type !== 'directory') {
      throw new NotADirectoryError(path);
    }

    return Array.from(node.children.values());
  }

  /**
   * Get the base name (last segment) of a path
   */
  getBaseName(path: string): string {
    const normalized = this.normalizePath(path);
    if (normalized === '/') {
      return '';
    }
    const lastSlash = normalized.lastIndexOf('/');
    return normalized.substring(lastSlash + 1);
  }

  /**
   * Get the directory name (parent path) of a path
   */
  getDirName(path: string): string {
    return this.getParentPath(path);
  }

  /**
   * Get the full path string for a node
   */
  private getPathString(node: FileNode): string {
    if (node === this.root) {
      return '/';
    }

    const segments: string[] = [];
    let current: FileNode | null = node;

    while (current && current !== this.root) {
      segments.unshift(current.name);
      current = current.parent;
    }

    return '/' + segments.join('/');
  }

  /**
   * Get the full path string for a given path
   */
  getPath(path: string): string {
    const node = this.getNode(path);
    return this.getPathString(node);
  }

  /**
   * Change permissions on a file or directory
   * @throws {NotFoundError} if path doesn't exist
   */
  chmod(path: string, permissions: string): void {
    const node = this.getNode(path);
    
    // Validate permission format (should be 9 characters like rwxr-xr-x)
    if (!/^[rwx-]{9}$/.test(permissions)) {
      throw new FileSystemError(
        `Invalid permission format: ${permissions}. Expected format like 'rwxr-xr-x'`,
        'EINVAL'
      );
    }

    node.permissions = permissions;
    node.modified = new Date();
  }

  /**
   * Get file/directory stats
   * @throws {NotFoundError} if path doesn't exist
   */
  getStats(path: string): {
    name: string;
    type: NodeType;
    size: number;
    permissions: string;
    owner: string;
    group: string;
    created: Date;
    modified: Date;
  } {
    const node = this.getNode(path);

    // Calculate size: for files it's content length, for directories it's number of children
    const size = node.type === 'file' 
      ? node.content.length 
      : node.children.size;

    return {
      name: node.name,
      type: node.type,
      size,
      permissions: node.permissions,
      owner: node.owner,
      group: node.group,
      created: node.created,
      modified: node.modified,
    };
  }

  /**
   * Get the root directory (for testing/debugging)
   */
  getRoot(): DirectoryNode {
    return this.root;
  }

  /**
   * Apply a filesystem state (from lesson/exercise configuration)
   * This resets the filesystem to match the provided state
   */
  applyState(state: { root: SerializedNode; cwd?: string }): void {
    // Reset root
    this.root = this.createDirectoryNode('');
    this.root.parent = null;

    // Recursively build the tree from state
    const buildTree = (stateNode: SerializedNode, parent: DirectoryNode): FileNode => {
      const node: FileNode = {
        name: stateNode.name,
        type: stateNode.type,
        content: stateNode.content || '',
        children: new Map<string, FileNode>(),
        parent: parent,
        permissions: stateNode.permissions || (stateNode.type === 'directory' ? DEFAULT_DIR_PERMISSIONS : DEFAULT_FILE_PERMISSIONS),
        owner: stateNode.owner || DEFAULT_OWNER,
        group: stateNode.group || DEFAULT_GROUP,
        created: new Date(stateNode.createdAt || Date.now()),
        modified: new Date(stateNode.modifiedAt || Date.now()),
      };

      if (stateNode.type === 'directory' && stateNode.children) {
        for (const childState of stateNode.children) {
          const childNode = buildTree(childState, node as DirectoryNode);
          node.children.set(childState.name, childNode);
        }
      }

      return node;
    };

    // Build children of root
    if (state.root.children) {
      for (const childState of state.root.children) {
        const childNode = buildTree(childState, this.root);
        this.root.children.set(childState.name, childNode);
      }
    }
  }

  /**
   * Serialize the filesystem to a JSON-serializable object
   */
  serialize(): object {
    return this.serializeNode(this.root);
  }

  /**
   * Serialize a node and its children
   */
  private serializeNode(node: FileNode): SerializedNode {
    const result: SerializedNode = {
      name: node.name,
      type: node.type,
      permissions: node.permissions,
      owner: node.owner,
      group: node.group,
      createdAt: node.created.toISOString(),
      modifiedAt: node.modified.toISOString(),
    };

    if (node.type === 'file') {
      result.content = node.content;
    } else {
      result.children = Array.from(node.children.values()).map((child) =>
        this.serializeNode(child)
      );
    }

    return result;
  }

  /**
   * Create a deep clone of this filesystem
   */
  clone(): FileSystem {
    const cloned = new FileSystem();
    // Clear the default structure that was created
    cloned.root = this.deepCopyNode(this.root, '') as DirectoryNode;
    cloned.root.parent = null;
    return cloned;
  }
}

export default FileSystem;

/**
 * Virtual Filesystem exports
 */

export {
  FileSystem,
  FileSystemError,
  NotFoundError,
  NotADirectoryError,
  IsADirectoryError,
  AlreadyExistsError,
  NotEmptyError,
  PermissionDeniedError,
} from './FileSystem';

export type {
  NodeType,
  FileNode,
  DirectoryNode,
  RegularFileNode,
} from './FileSystem';

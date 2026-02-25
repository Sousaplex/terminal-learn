import React, { useEffect, useState } from 'react';
import { Folder, File, ChevronRight, Home } from 'lucide-react';
import type { FileNode } from '../../lib/filesystem/FileSystem';

interface FileExplorerProps {
  currentPath: string;
  filesystem: {
    listDirectory(path: string): FileNode[];
    getNode(path: string): FileNode | null;
  };
  changedPaths?: string[];
}

interface FileTreeItemProps {
  node: FileNode;
  depth: number;
  currentPath: string;
  isInCurrentPath: boolean;
  changedPaths?: string[];
}

const FileTreeItem: React.FC<FileTreeItemProps> = ({ node, depth, currentPath, isInCurrentPath, changedPaths = [] }) => {
  const isDirectory = node.type === 'directory';
  const [flashKey, setFlashKey] = useState(0);
  
  // Check if this node is the current directory
  const isCurrentDir = currentPath === getFullPath(node);
  
  // Get full path of this node
  function getFullPath(node: FileNode): string {
    const parts: string[] = [node.name];
    let current = node;
    while (current.parent && current.parent.name !== '') {
      parts.unshift(current.parent.name);
      current = current.parent;
    }
    const path = '/' + parts.join('/');
    // Handle root case
    return path === '/' ? '/' : path.replace(/\/+/g, '/');
  }
  
  const fullPath = getFullPath(node);
  const isChanged = changedPaths.includes(fullPath);
  
  // Trigger flash animation when changed
  useEffect(() => {
    if (isChanged) {
      setFlashKey(prev => prev + 1);
    }
  }, [isChanged, changedPaths]);
  
  
  // Determine if children should be shown:
  // - Always show if in current path
  // - Show if this IS the current directory
  const shouldShowChildren = isDirectory && (isInCurrentPath || isCurrentDir);

  return (
    <div className="select-none" key={`${fullPath}-${flashKey}`}>
      <div
        className={`
          flex items-center py-1 px-2 text-sm rounded cursor-default transition-colors duration-300
          ${isCurrentDir ? 'bg-blue-500/20 text-blue-300' : 'hover:bg-gray-700/50 text-gray-300'}
          ${isChanged ? 'animate-flash-change' : ''}
        `}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {/* Tree connector line */}
        {depth > 0 && (
          <div className="flex items-center mr-1">
            <div className="w-3 border-l border-b border-gray-600 h-3" />
          </div>
        )}
        
        {/* Icon */}
        {isDirectory ? (
          <Folder className={`w-4 h-4 mr-2 ${isCurrentDir ? 'text-blue-400' : 'text-amber-400'}`} />
        ) : (
          <File className="w-4 h-4 mr-2 text-gray-400" />
        )}
        
        {/* Name */}
        <span className={isCurrentDir ? 'text-blue-300 font-medium' : ''}>
          {node.name}
        </span>
        
        {/* Current directory indicator */}
        {isCurrentDir && (
          <span className="ml-2 text-xs text-blue-400 bg-blue-500/20 px-1.5 py-0.5 rounded">
            current
          </span>
        )}
      </div>
      
      {/* Render children if should show them */}
      {shouldShowChildren && node.children && (
        <div>
          {Array.from(node.children.values()).map((child) => {
            const childPath = getFullPath(child);
            // Child is in current path if current path starts with child's path
            const childIsInPath = currentPath.startsWith(childPath) || 
              (childPath !== '/' && currentPath.includes(childPath + '/'));
            
            return (
              <FileTreeItem
                key={child.name}
                node={child}
                depth={depth + 1}
                currentPath={currentPath}
                isInCurrentPath={childIsInPath}
                changedPaths={changedPaths}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export const FileExplorer: React.FC<FileExplorerProps> = ({ currentPath, filesystem, changedPaths = [] }) => {
  const [flashItems, setFlashItems] = useState<Set<string>>(new Set());
  
  // Track changed items and trigger flash animation
  useEffect(() => {
    if (changedPaths.length > 0) {
      const currentPathFull = currentPath === '/' ? '/' : currentPath;
      const itemsInCurrentDir = changedPaths.filter(p => {
        const parentDir = p.substring(0, p.lastIndexOf('/')) || '/';
        return parentDir === currentPathFull || p === currentPathFull;
      });
      
      if (itemsInCurrentDir.length > 0) {
        setFlashItems(new Set(itemsInCurrentDir));
        const timer = setTimeout(() => setFlashItems(new Set()), 1500);
        return () => clearTimeout(timer);
      }
    }
  }, [changedPaths, currentPath]);
  // Get the root node
  const rootNode = filesystem.getNode('/');
  
  if (!rootNode) {
    return (
      <div className="h-full bg-gray-900 text-gray-400 p-4">
        <p className="text-sm">No filesystem available</p>
      </div>
    );
  }

  // Get path segments for breadcrumb
  const pathSegments = currentPath.split('/').filter(Boolean);

  // Get current directory contents to display at top
  const getCurrentDirContents = (): FileNode[] => {
    try {
      return filesystem.listDirectory(currentPath);
    } catch {
      return [];
    }
  };

  const currentDirContents = getCurrentDirContents();

  return (
    <div className="h-full bg-gray-900 flex flex-col border-t border-gray-800">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <Folder className="w-4 h-4 text-amber-400" />
          <span className="text-sm font-medium text-gray-200">File Explorer</span>
        </div>
        <span className="text-xs text-gray-500">Live</span>
      </div>
      
      {/* Current Path Breadcrumb */}
      <div className="px-4 py-2 bg-gray-900/50 border-b border-gray-800">
        <div className="flex items-center text-xs text-gray-400 overflow-x-auto scrollbar-thin">
          <Home className="w-3 h-3 mr-1 text-gray-500" />
          <span>/</span>
          {pathSegments.map((segment, index) => (
            <React.Fragment key={index}>
              <ChevronRight className="w-3 h-3 mx-1 text-gray-600" />
              <span className={index === pathSegments.length - 1 ? 'text-blue-400 font-medium' : ''}>
                {segment}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>
      
      {/* Current Directory Contents - Shown first */}
      {currentDirContents.length > 0 && (
        <div className="px-4 py-2 bg-gray-800/30 border-b border-gray-700">
          <div className="text-xs text-gray-500 mb-1">Contents of current directory:</div>
          <div className="flex flex-wrap gap-2">
            {currentDirContents.map((item) => {
              const itemPath = currentPath === '/' ? `/${item.name}` : `${currentPath}/${item.name}`;
              const isFlashing = flashItems.has(itemPath) || changedPaths.includes(itemPath);
              return (
              <div 
                key={item.name}
                className={`
                  flex items-center gap-1 px-2 py-1 rounded text-xs transition-all duration-300
                  ${item.type === 'directory' 
                    ? 'bg-amber-500/10 text-amber-300' 
                    : 'bg-gray-700/50 text-gray-300'}
                  ${isFlashing ? 'animate-flash-change' : ''}
                `}
              >
                {item.type === 'directory' ? (
                  <Folder className="w-3 h-3" />
                ) : (
                  <File className="w-3 h-3" />
                )}
                <span>{item.name}</span>
              </div>
            )})}
          </div>
        </div>
      )}
      
      {/* File Tree */}
      <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
        {/* Root */}
        <div
          className={`
            flex items-center py-1 px-2 text-sm rounded cursor-default
            ${currentPath === '/' ? 'bg-blue-500/20 text-blue-300' : 'hover:bg-gray-700/50 text-gray-300'}
          `}
        >
          <Folder className={`w-4 h-4 mr-2 ${currentPath === '/' ? 'text-blue-400' : 'text-amber-400'}`} />
          <span className={currentPath === '/' ? 'text-blue-300 font-medium' : ''}>/</span>
          {currentPath === '/' && (
            <span className="ml-2 text-xs text-blue-400 bg-blue-500/20 px-1.5 py-0.5 rounded">
              current
            </span>
          )}
        </div>
        
        {/* Render home directory contents - expanded to show current path */}
        {(() => {
          try {
            const homeNode = filesystem.getNode('/home');
            if (homeNode && homeNode.type === 'directory' && homeNode.children) {
              return Array.from(homeNode.children.values()).map((child) => {
                // Check if this child is in the current path
                const childPath = '/' + child.name;
                const isInPath = currentPath.startsWith(childPath) || 
                  currentPath.includes('/' + child.name + '/');
                
                return (
                  <FileTreeItem
                    key={child.name}
                    node={child}
                    depth={1}
                    currentPath={currentPath}
                    isInCurrentPath={isInPath}
                  />
                );
              });
            }
          } catch {
            // Fallback: show nothing
          }
          return null;
        })()}
      </div>
      
      {/* Status bar */}
      <div className="px-4 py-2 bg-gray-800 border-t border-gray-700 text-xs text-gray-500">
        <div className="flex items-center justify-between">
          <span>CWD: {currentPath}</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Live
          </span>
        </div>
      </div>
    </div>
  );
};

export default FileExplorer;

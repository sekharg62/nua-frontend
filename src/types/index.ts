export interface User {
  id: string;
  _id?: string;
  email: string;
  name: string;
  createdAt?: string;
}

export interface FileItem {
  _id: string;
  id?: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  url: string;
  owner: string | User;
  isCompressed: boolean;
  originalSize?: number;
  createdAt: string;
  updatedAt: string;
}

export type Permission = 'view' | 'download';
export type ShareType = 'user' | 'link';

export interface Share {
  _id: string;
  id?: string;
  file: string | FileItem;
  owner: string | User;
  shareType: ShareType;
  sharedWith?: string | User;
  shareLink?: string;
  permission: Permission;
  expiresAt?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  fullShareLink?: string;
}

export interface AuditLog {
  _id: string;
  user: string | User;
  action: string;
  file?: string | FileItem;
  share?: string | Share;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items?: T[];
  files?: T[];
  shares?: T[];
  logs?: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AuthData {
  user: User;
  token: string;
}

export interface FileStats {
  totalFiles: number;
  totalSize: number;
  filesByType: { _id: string; count: number }[];
  recentFiles: FileItem[];
}


import React, { useState, useEffect, useCallback } from 'react';
import { Share2, Loader2, RefreshCw, Download, Eye, Clock } from 'lucide-react';
import { Layout, EmptyState } from '../components';
import type { Share, FileItem, User } from '../types';
import { filesApi } from '../api';
import { formatFileSize, formatRelativeTime, isExpired, getMimeTypeCategory, getFileIconClass } from '../utils/helpers';
import { FileText, Image, Video, Music, Archive, FileSpreadsheet, File } from 'lucide-react';
import toast from 'react-hot-toast';

const SharedWithMe: React.FC = () => {
  const [shares, setShares] = useState<Share[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadShares = useCallback(async () => {
    try {
      const data = await filesApi.getSharedWithMe({ limit: 50 });
      setShares((data.shares as unknown as Share[]) || []);
    } catch (error) {
      toast.error('Failed to load shared files');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShares();
  }, [loadShares]);

  const handleDownload = async (fileId: string) => {
    try {
      toast.loading('Preparing download...', { id: 'download' });
      await filesApi.downloadFile(fileId);
      toast.success('Download started', { id: 'download' });
    } catch (error) {
      toast.error('Download failed. You may not have download permission.', { id: 'download' });
    }
  };

  const getFileIcon = (mimeType: string) => {
    const category = getMimeTypeCategory(mimeType);
    switch (category) {
      case 'image': return Image;
      case 'video': return Video;
      case 'audio': return Music;
      case 'pdf': return FileText;
      case 'document': return FileText;
      case 'spreadsheet': return FileSpreadsheet;
      case 'archive': return Archive;
      default: return File;
    }
  };

  return (
    <Layout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold">Shared with Me</h1>
          <p className="text-dark-400 mt-1">Files that others have shared with you</p>
        </div>
        <button
          onClick={loadShares}
          className="btn-secondary"
          disabled={isLoading}
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* File list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
        </div>
      ) : shares.length === 0 ? (
        <EmptyState
          icon={Share2}
          title="No shared files"
          description="When someone shares a file with you, it will appear here."
        />
      ) : (
        <div className="grid gap-4">
          {shares.map((share, index) => {
            const file = share.file as FileItem;
            const owner = share.owner as User;
            const FileIcon = getFileIcon(file.mimeType);
            const iconClass = getFileIconClass(file.mimeType);
            const expired = isExpired(share.expiresAt);

            return (
              <div
                key={share._id}
                className={`card group hover:border-dark-700 transition-all duration-200 animate-slide-up ${
                  expired ? 'opacity-50' : ''
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start gap-4">
                  {/* File icon */}
                  <div className={`file-icon ${iconClass}`}>
                    <FileIcon className="w-6 h-6" />
                  </div>

                  {/* File info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate text-dark-200 group-hover:text-white transition-colors">
                      {file.originalName}
                    </h3>
                    <div className="flex items-center gap-3 mt-1 text-sm text-dark-500">
                      <span>Shared by {owner.name}</span>
                      <span className="w-1 h-1 rounded-full bg-dark-600" />
                      <span>{formatFileSize(file.size)}</span>
                      <span className="w-1 h-1 rounded-full bg-dark-600" />
                      <span>{formatRelativeTime(share.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs ${
                        share.permission === 'download' 
                          ? 'bg-green-500/10 border border-green-500/20 text-green-400'
                          : 'bg-primary-500/10 border border-primary-500/20 text-primary-400'
                      }`}>
                        {share.permission === 'download' ? (
                          <>
                            <Download className="w-3 h-3" />
                            Can download
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" />
                            View only
                          </>
                        )}
                      </span>
                      {share.expiresAt && (
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs ${
                          expired
                            ? 'bg-red-500/10 border border-red-500/20 text-red-400'
                            : 'bg-amber-500/10 border border-amber-500/20 text-amber-400'
                        }`}>
                          <Clock className="w-3 h-3" />
                          {expired ? 'Expired' : `Expires ${formatRelativeTime(share.expiresAt)}`}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  {!expired && share.permission === 'download' && (
                    <button
                      onClick={() => handleDownload(file._id)}
                      className="p-2.5 hover:bg-primary-500/20 border border-transparent hover:border-primary-500/30 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Download className="w-5 h-5 text-primary-400" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
};

export default SharedWithMe;


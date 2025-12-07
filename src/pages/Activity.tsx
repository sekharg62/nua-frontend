import React, { useState, useEffect, useCallback } from 'react';
import { History, Loader2, RefreshCw, Upload, Download, Trash2, Share2, Eye, Link2, XCircle } from 'lucide-react';
import { Layout, EmptyState } from '../components';
import type { AuditLog, FileItem } from '../types';
import { auditApi } from '../api';
import { formatRelativeTime, getActionLabel } from '../utils/helpers';
import toast from 'react-hot-toast';

const Activity: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const loadLogs = useCallback(async (pageNum: number = 1) => {
    try {
      const data = await auditApi.getMyAudit({ page: pageNum, limit: 10 });
      const newLogs = (data.logs || []) as AuditLog[];
      
      if (pageNum === 1) {
        setLogs(newLogs);
      } else {
        setLogs(prev => [...prev, ...newLogs]);
      }
      
      setHasMore(pageNum < data.totalPages);
    } catch (error) {
      toast.error('Failed to load activity');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadLogs(nextPage);
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'file_upload': return Upload;
      case 'file_download': return Download;
      case 'file_delete': return Trash2;
      case 'file_share_user': return Share2;
      case 'file_share_link': return Link2;
      case 'share_revoke': return XCircle;
      case 'share_access': return Eye;
      case 'file_view': return Eye;
      default: return History;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'file_upload': return 'bg-green-500/20 text-green-400';
      case 'file_download': return 'bg-primary-500/20 text-primary-400';
      case 'file_delete': return 'bg-red-500/20 text-red-400';
      case 'file_share_user':
      case 'file_share_link': return 'bg-accent-500/20 text-accent-400';
      case 'share_revoke': return 'bg-amber-500/20 text-amber-400';
      case 'share_access':
      case 'file_view': return 'bg-blue-500/20 text-blue-400';
      default: return 'bg-dark-500/20 text-dark-400';
    }
  };

  return (
    <Layout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold">Activity</h1>
          <p className="text-dark-400 mt-1">Track your file activity and share history</p>
        </div>
        <button
          onClick={() => {
            setPage(1);
            setIsLoading(true);
            loadLogs(1);
          }}
          className="btn-secondary"
          disabled={isLoading}
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Activity list */}
      {isLoading && logs.length === 0 ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
        </div>
      ) : logs.length === 0 ? (
        <EmptyState
          icon={History}
          title="No activity yet"
          description="Your file activity will appear here as you upload, share, and download files."
        />
      ) : (
        <div className="space-y-1">
          {logs.map((log, index) => {
            const Icon = getActionIcon(log.action);
            const colorClass = getActionColor(log.action);
            const file = log.file as FileItem | undefined;

            return (
              <div
                key={log._id}
                className="flex items-center gap-4 p-4 rounded-xl hover:bg-dark-800/30 transition-colors animate-slide-up"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <div className={`w-10 h-10 rounded-xl ${colorClass} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-dark-200">
                    <span className="font-medium">{getActionLabel(log.action)}</span>
                    {file && (
                      <>
                        {' '}
                        <span className="text-dark-400">—</span>{' '}
                        <span className="text-dark-300 truncate">{file.originalName}</span>
                      </>
                    )}
                  </p>
                  <p className="text-sm text-dark-500">{formatRelativeTime(log.createdAt)}</p>
                </div>
              </div>
            );
          })}
          
          {hasMore && (
            <div className="flex justify-center pt-4">
              <button
                onClick={handleLoadMore}
                className="btn-secondary"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Load more'
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default Activity;


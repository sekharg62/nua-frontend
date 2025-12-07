import React, { useState, useEffect, useCallback } from 'react';
import { Upload, FolderOpen, Loader2, RefreshCw, HardDrive } from 'lucide-react';
import { Layout, FileUpload, FileCard, FileDetailsModal, ShareModal, ConfirmModal, EmptyState } from '../components';
import type { FileItem } from '../types';
import { filesApi } from '../api';
import { formatFileSize } from '../utils/helpers';
import toast from 'react-hot-toast';

const Dashboard: React.FC = () => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [viewFile, setViewFile] = useState<FileItem | null>(null);
  const [shareFile, setShareFile] = useState<FileItem | null>(null);
  const [deleteFile, setDeleteFile] = useState<FileItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [stats, setStats] = useState({ totalFiles: 0, totalSize: 0 });

  const loadFiles = useCallback(async () => {
    try {
      const [filesData, statsData] = await Promise.all([
        filesApi.getMyFiles({ limit: 50, sortBy: 'createdAt', sortOrder: 'desc' }),
        filesApi.getStats(),
      ]);
      setFiles(filesData.files || []);
      setStats({
        totalFiles: statsData.totalFiles,
        totalSize: statsData.totalSize,
      });
    } catch (error) {
      toast.error('Failed to load files');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const handleDownload = async (file: FileItem) => {
    try {
      toast.loading('Preparing download...', { id: 'download' });
      await filesApi.downloadFile(file._id);
      toast.success('Download started', { id: 'download' });
    } catch (error) {
      toast.error('Download failed', { id: 'download' });
    }
  };

  const handleDelete = async () => {
    if (!deleteFile) return;
    
    setIsDeleting(true);
    try {
      await filesApi.deleteFile(deleteFile._id);
      toast.success('File deleted');
      setDeleteFile(null);
      loadFiles();
    } catch (error) {
      toast.error('Failed to delete file');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Layout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold">My Files</h1>
          <p className="text-dark-400 mt-1">Manage and share your uploaded files</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadFiles}
            className="btn-secondary"
            disabled={isLoading}
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            onClick={() => setShowUpload(true)}
            className="btn-primary"
          >
            <Upload className="w-4 h-4" />
            Upload Files
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center">
            <FolderOpen className="w-6 h-6 text-primary-400" />
          </div>
          <div>
            <p className="text-2xl font-display font-bold">{stats.totalFiles}</p>
            <p className="text-sm text-dark-500">Total Files</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-accent-500/20 flex items-center justify-center">
            <HardDrive className="w-6 h-6 text-accent-400" />
          </div>
          <div>
            <p className="text-2xl font-display font-bold">{formatFileSize(stats.totalSize)}</p>
            <p className="text-sm text-dark-500">Storage Used</p>
          </div>
        </div>
      </div>

      {/* File list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
        </div>
      ) : files.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No files yet"
          description="Upload your first file to get started. You can drag and drop or click the upload button."
          action={{
            label: 'Upload Files',
            onClick: () => setShowUpload(true),
          }}
        />
      ) : (
        <div className="grid gap-4">
          {files.map((file, index) => (
            <div
              key={file._id}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <FileCard
                file={file}
                onDownload={handleDownload}
                onShare={setShareFile}
                onDelete={setDeleteFile}
                onView={setViewFile}
              />
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {showUpload && (
        <FileUpload
          onUploadComplete={loadFiles}
          onClose={() => setShowUpload(false)}
        />
      )}

      {viewFile && (
        <FileDetailsModal
          file={viewFile}
          onClose={() => setViewFile(null)}
          onDownload={handleDownload}
          onShare={setShareFile}
        />
      )}

      {shareFile && (
        <ShareModal
          file={shareFile}
          onClose={() => setShareFile(null)}
        />
      )}

      {deleteFile && (
        <ConfirmModal
          title="Delete file?"
          message={`Are you sure you want to delete "${deleteFile.originalName}"? This action cannot be undone.`}
          confirmText="Delete"
          isLoading={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => setDeleteFile(null)}
          variant="danger"
        />
      )}
    </Layout>
  );
};

export default Dashboard;


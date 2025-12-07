import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Cloud, 
  Download, 
  Eye, 
  Loader2, 
  AlertCircle,
  FileText,
  Image,
  Video,
  Music,
  Archive,
  FileSpreadsheet,
  File,
  Clock,
  User,
  ArrowLeft
} from 'lucide-react';
import { sharesApi } from '../api';
import type { FileItem, User as UserType, Permission } from '../types';
import { formatFileSize, formatDateTime, getMimeTypeCategory, getFileIconClass, isExpired } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SharedFile: React.FC = () => {
  const { shareLink } = useParams<{ shareLink: string }>();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [file, setFile] = useState<FileItem | null>(null);
  const [owner, setOwner] = useState<UserType | null>(null);
  const [permission, setPermission] = useState<Permission>('view');
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      // Redirect to login with return URL
      navigate(`/login?redirect=/shared/${shareLink}`);
      return;
    }
    
    if (isAuthenticated && shareLink) {
      loadSharedFile();
    }
  }, [isAuthenticated, authLoading, shareLink]);

  const loadSharedFile = async () => {
    try {
      const data = await sharesApi.accessViaLink(shareLink!);
      setFile(data.file);
      setOwner(data.owner);
      setPermission(data.permission);
      setExpiresAt(data.share.expiresAt || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to access shared file');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!shareLink) return;
    
    setIsDownloading(true);
    try {
      await sharesApi.downloadViaLink(shareLink);
      toast.success('Download started');
    } catch (err) {
      toast.error('Download failed');
    } finally {
      setIsDownloading(false);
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

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="card max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-500/20 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-8 h-8 text-red-400" />
          </div>
          <h1 className="text-xl font-display font-bold mb-2">Access Denied</h1>
          <p className="text-dark-400 mb-6">{error}</p>
          <Link to="/dashboard" className="btn-primary inline-flex">
            <ArrowLeft className="w-4 h-4" />
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!file) {
    return null;
  }

  const FileIcon = getFileIcon(file.mimeType);
  const iconClass = getFileIconClass(file.mimeType);
  const expired = isExpired(expiresAt);

  return (
    <div className="min-h-screen p-4 flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-4 mb-8">
        <Link to="/dashboard" className="p-2 hover:bg-dark-800 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
            <Cloud className="w-6 h-6 text-white" />
          </div>
          <span className="font-display font-bold text-xl gradient-text">NuaShare</span>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center">
        <div className="card max-w-lg w-full">
          {expired ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 flex items-center justify-center mx-auto mb-6">
                <Clock className="w-8 h-8 text-amber-400" />
              </div>
              <h1 className="text-xl font-display font-bold mb-2">Link Expired</h1>
              <p className="text-dark-400">This share link has expired and is no longer accessible.</p>
            </div>
          ) : (
            <>
              {/* File preview */}
              <div className="flex items-center gap-4 pb-6 border-b border-dark-800">
                <div className={`file-icon w-16 h-16 ${iconClass}`}>
                  <FileIcon className="w-8 h-8" />
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-lg font-display font-semibold truncate">{file.originalName}</h1>
                  <p className="text-sm text-dark-500">{formatFileSize(file.size)}</p>
                </div>
              </div>

              {/* Metadata */}
              <div className="py-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-dark-700 flex items-center justify-center">
                    <User className="w-4 h-4 text-dark-400" />
                  </div>
                  <div>
                    <p className="text-sm text-dark-500">Shared by</p>
                    <p className="font-medium">{owner?.name || 'Unknown'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-dark-700 flex items-center justify-center">
                    {permission === 'download' ? (
                      <Download className="w-4 h-4 text-dark-400" />
                    ) : (
                      <Eye className="w-4 h-4 text-dark-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-dark-500">Permission</p>
                    <p className="font-medium">
                      {permission === 'download' ? 'View & Download' : 'View Only'}
                    </p>
                  </div>
                </div>

                {expiresAt && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-dark-700 flex items-center justify-center">
                      <Clock className="w-4 h-4 text-dark-400" />
                    </div>
                    <div>
                      <p className="text-sm text-dark-500">Expires</p>
                      <p className="font-medium">{formatDateTime(expiresAt)}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="pt-6 border-t border-dark-800">
                {permission === 'download' ? (
                  <button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="btn-primary w-full"
                  >
                    {isDownloading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <Download className="w-5 h-5" />
                        Download File
                      </>
                    )}
                  </button>
                ) : (
                  <div className="text-center text-dark-400">
                    <Eye className="w-6 h-6 mx-auto mb-2" />
                    <p className="text-sm">View-only access. Download is not permitted.</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SharedFile;


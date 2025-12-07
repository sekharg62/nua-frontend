import React from 'react';
import { 
  FileText, 
  Image, 
  Video, 
  Music, 
  Archive, 
  FileSpreadsheet,
  File,
  Download,
  Share2,
  Trash2,
  MoreVertical,
  Eye
} from 'lucide-react';
import type { FileItem } from '../types';
import { formatFileSize, formatRelativeTime, getMimeTypeCategory, getFileIconClass } from '../utils/helpers';

interface FileCardProps {
  file: FileItem;
  onDownload: (file: FileItem) => void;
  onShare: (file: FileItem) => void;
  onDelete: (file: FileItem) => void;
  onView?: (file: FileItem) => void;
  showActions?: boolean;
}

const FileCard: React.FC<FileCardProps> = ({ 
  file, 
  onDownload, 
  onShare, 
  onDelete,
  onView,
  showActions = true 
}) => {
  const [menuOpen, setMenuOpen] = React.useState(false);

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

  const FileIcon = getFileIcon(file.mimeType);
  const iconClass = getFileIconClass(file.mimeType);

  return (
    <div className={`card group hover:border-dark-700 transition-all duration-200 ${menuOpen ? 'relative z-50' : 'relative z-0'}`}>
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
            <span>{formatFileSize(file.size)}</span>
            <span className="w-1 h-1 rounded-full bg-dark-600" />
            <span>{formatRelativeTime(file.createdAt)}</span>
          </div>
          {file.isCompressed && file.originalSize && (
            <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 bg-green-500/10 border border-green-500/20 rounded-md">
              <span className="text-xs text-green-400">
                Compressed ({Math.round((1 - file.size / file.originalSize) * 100)}% saved)
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        {showActions && (
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 cursor-pointer hover:bg-dark-800 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
            >
              <MoreVertical className="w-5 h-5 text-dark-400" />
            </button>

            {menuOpen && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 top-full mt-1 w-48 bg-dark-800 border border-dark-700 rounded-xl shadow-xl z-20 py-1 animate-slide-down">
                  {onView && (
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onView(file);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-dark-300 hover:text-white hover:bg-dark-700 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onDownload(file);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-dark-300 hover:text-white hover:bg-dark-700 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onShare(file);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-dark-300 hover:text-white hover:bg-dark-700 transition-colors"
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                  <hr className="my-1 border-dark-700" />
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete(file);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FileCard;


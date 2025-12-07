import React from 'react';
import { 
  X, 
  FileText, 
  Image, 
  Video, 
  Music, 
  Archive, 
  FileSpreadsheet,
  File,
  Download,
  Share2,
  Calendar,
  HardDrive,
  Layers,
  Clock
} from 'lucide-react';
import type { FileItem } from '../types';
import { formatFileSize, formatDateTime, getMimeTypeCategory, getFileIconClass } from '../utils/helpers';

interface FileDetailsModalProps {
  file: FileItem;
  onClose: () => void;
  onDownload: (file: FileItem) => void;
  onShare: (file: FileItem) => void;
}

const FileDetailsModal: React.FC<FileDetailsModalProps> = ({ 
  file, 
  onClose, 
  onDownload, 
  onShare 
}) => {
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

  const details = [
    { icon: Layers, label: 'Type', value: file.mimeType },
    { icon: HardDrive, label: 'Size', value: formatFileSize(file.size) },
    { icon: Calendar, label: 'Uploaded', value: formatDateTime(file.createdAt) },
    { icon: Clock, label: 'Last Modified', value: formatDateTime(file.updatedAt) },
  ];

  if (file.isCompressed && file.originalSize) {
    details.push({
      icon: Archive,
      label: 'Original Size',
      value: `${formatFileSize(file.originalSize)} (${Math.round((1 - file.size / file.originalSize) * 100)}% compressed)`
    });
  }

  return (
    <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-lg animate-scale-in">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-dark-800">
          <div className="flex items-center gap-4 min-w-0">
            <div className={`file-icon w-14 h-14 ${iconClass} flex-shrink-0`}>
              <FileIcon className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-display font-semibold truncate">{file.originalName}</h2>
              <p className="text-sm text-dark-500">{getMimeTypeCategory(file.mimeType).toUpperCase()}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-dark-800 rounded-lg transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Details */}
        <div className="py-6 space-y-4">
          {details.map((detail, index) => (
            <div key={index} className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-dark-800 flex items-center justify-center flex-shrink-0">
                <detail.icon className="w-5 h-5 text-dark-400" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-dark-500">{detail.label}</p>
                <p className="font-medium truncate">{detail.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-4 border-t border-dark-800">
          <button
            onClick={() => {
              onDownload(file);
              onClose();
            }}
            className="btn-secondary flex-1"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
          <button
            onClick={() => {
              onShare(file);
              onClose();
            }}
            className="btn-primary flex-1"
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>
      </div>
    </div>
  );
};

export default FileDetailsModal;


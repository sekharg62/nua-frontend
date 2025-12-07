import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, File, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { filesApi } from '../api';
import { formatFileSize } from '../utils/helpers';
import toast from 'react-hot-toast';

interface FileUploadProps {
  onUploadComplete: () => void;
  onClose: () => void;
}

interface UploadFile {
  file: File;
  id: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ onUploadComplete, onClose }) => {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles: UploadFile[] = acceptedFiles.map((file) => ({
      file,
      id: Math.random().toString(36).substring(7),
      status: 'pending',
      progress: 0,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: 50 * 1024 * 1024, // 50MB
  });

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const uploadFiles = async () => {
    if (files.length === 0) return;

    setIsUploading(true);
    const filesToUpload = files.filter((f) => f.status === 'pending');

    try {
      // Mark all as uploading
      setFiles((prev) =>
        prev.map((f) =>
          f.status === 'pending' ? { ...f, status: 'uploading' as const } : f
        )
      );

      await filesApi.upload(
        filesToUpload.map((f) => f.file),
        (progress) => {
          setFiles((prev) =>
            prev.map((f) =>
              f.status === 'uploading' ? { ...f, progress } : f
            )
          );
        }
      );

      // Mark all as success
      setFiles((prev) =>
        prev.map((f) =>
          f.status === 'uploading'
            ? { ...f, status: 'success' as const, progress: 100 }
            : f
        )
      );

      toast.success(`${filesToUpload.length} file(s) uploaded successfully!`);
      onUploadComplete();
      
      // Close after a short delay
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      setFiles((prev) =>
        prev.map((f) =>
          f.status === 'uploading'
            ? { ...f, status: 'error' as const, error: 'Upload failed' }
            : f
        )
      );
      toast.error('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const pendingCount = files.filter((f) => f.status === 'pending').length;

  return (
    <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-dark-800">
          <h2 className="text-xl font-display font-semibold">Upload Files</h2>
          <button
            onClick={onClose}
            disabled={isUploading}
            className="p-2 hover:bg-dark-800 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`
            mt-4 border-2 border-dashed rounded-xl p-8 text-center
            transition-all duration-200 cursor-pointer
            ${isDragActive
              ? 'border-primary-500 bg-primary-500/10'
              : 'border-dark-700 hover:border-dark-600 hover:bg-dark-800/50'
            }
          `}
        >
          <input {...getInputProps()} />
          <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragActive ? 'text-primary-400' : 'text-dark-500'}`} />
          <p className="text-dark-300 font-medium">
            {isDragActive ? 'Drop files here...' : 'Drag & drop files here'}
          </p>
          <p className="text-dark-500 text-sm mt-1">
            or click to browse (max 50MB per file)
          </p>
        </div>

        {/* File list */}
        {files.length > 0 && (
          <div className="mt-4 flex-1 overflow-auto scrollbar-thin">
            <div className="space-y-2">
              {files.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center gap-3 p-3 bg-dark-800/50 rounded-xl"
                >
                  <div className="w-10 h-10 rounded-lg bg-dark-700 flex items-center justify-center">
                    <File className="w-5 h-5 text-dark-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{f.file.name}</p>
                    <p className="text-xs text-dark-500">{formatFileSize(f.file.size)}</p>
                    {f.status === 'uploading' && (
                      <div className="mt-1 h-1 bg-dark-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-500 transition-all duration-300"
                          style={{ width: `${f.progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex-shrink-0">
                    {f.status === 'pending' && (
                      <button
                        onClick={() => removeFile(f.id)}
                        className="p-1.5 hover:bg-dark-700 rounded-lg transition-colors"
                      >
                        <X className="w-4 h-4 text-dark-400" />
                      </button>
                    )}
                    {f.status === 'uploading' && (
                      <Loader2 className="w-5 h-5 text-primary-400 animate-spin" />
                    )}
                    {f.status === 'success' && (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    )}
                    {f.status === 'error' && (
                      <AlertCircle className="w-5 h-5 text-red-400" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 mt-4 pt-4 border-t border-dark-800">
          <button
            onClick={onClose}
            disabled={isUploading}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            onClick={uploadFiles}
            disabled={pendingCount === 0 || isUploading}
            className="btn-primary"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload {pendingCount > 0 ? `(${pendingCount})` : ''}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;


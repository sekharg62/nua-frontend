import apiClient from './client';
import type { ApiResponse, FileItem, PaginatedResponse, FileStats } from '../types';

interface GetFilesParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const filesApi = {
  async upload(files: File[], onProgress?: (progress: number) => void): Promise<FileItem[]> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    const response = await apiClient.post<ApiResponse<FileItem[]>>('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Upload failed');
    }

    return response.data.data;
  },

  async getMyFiles(params: GetFilesParams = {}): Promise<PaginatedResponse<FileItem>> {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<FileItem>>>('/files', {
      params,
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to get files');
    }

    return response.data.data;
  },

  async getSharedWithMe(params: GetFilesParams = {}): Promise<PaginatedResponse<FileItem>> {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<FileItem>>>('/files/shared', {
      params,
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to get shared files');
    }

    return response.data.data;
  },

  async getFileById(id: string): Promise<FileItem> {
    const response = await apiClient.get<ApiResponse<FileItem>>(`/files/${id}`);

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to get file');
    }

    return response.data.data;
  },

  async downloadFile(id: string): Promise<void> {
    const response = await apiClient.get(`/files/${id}/download`, {
      responseType: 'blob',
    });

    // Get filename from content-disposition header or use default
    const contentDisposition = response.headers['content-disposition'];
    let filename = 'download';
    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?(.+)"?/);
      if (match) {
        filename = match[1];
      }
    }

    // Create blob link to download
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  async deleteFile(id: string): Promise<void> {
    const response = await apiClient.delete<ApiResponse>(`/files/${id}`);

    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to delete file');
    }
  },

  async getStats(): Promise<FileStats> {
    const response = await apiClient.get<ApiResponse<FileStats>>('/files/stats');

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to get stats');
    }

    return response.data.data;
  },
};


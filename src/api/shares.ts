import apiClient from './client';
import type { ApiResponse, Share, Permission, FileItem, User } from '../types';

interface ShareWithUserParams {
  fileId: string;
  userId: string;
  permission?: Permission;
  expiresAt?: string;
}

interface ShareViaLinkParams {
  fileId: string;
  permission?: Permission;
  expiresAt?: string;
}

interface ShareAccessData {
  share: Share;
  file: FileItem;
  owner: User;
  permission: Permission;
}

export const sharesApi = {
  async shareWithUser(params: ShareWithUserParams): Promise<Share> {
    const response = await apiClient.post<ApiResponse<Share>>('/shares/user', params);

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to share file');
    }

    return response.data.data;
  },

  async shareViaLink(params: ShareViaLinkParams): Promise<Share> {
    const response = await apiClient.post<ApiResponse<Share>>('/shares/link', params);

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to create share link');
    }

    return response.data.data;
  },

  async accessViaLink(shareLink: string): Promise<ShareAccessData> {
    const response = await apiClient.get<ApiResponse<ShareAccessData>>(`/shares/link/${shareLink}`);

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to access shared file');
    }

    return response.data.data;
  },

  async downloadViaLink(shareLink: string): Promise<void> {
    const response = await apiClient.get(`/shares/link/${shareLink}/download`, {
      responseType: 'blob',
    });

    const contentDisposition = response.headers['content-disposition'];
    let filename = 'download';
    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?(.+)"?/);
      if (match) {
        filename = match[1];
      }
    }

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  async getFileShares(fileId: string): Promise<Share[]> {
    const response = await apiClient.get<ApiResponse<Share[]>>(`/shares/file/${fileId}`);

    if (!response.data.success || !response.data.data) {
      return [];
    }

    return response.data.data;
  },

  async revokeShare(shareId: string): Promise<void> {
    const response = await apiClient.delete<ApiResponse>(`/shares/${shareId}`);

    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to revoke share');
    }
  },

  async updateShareExpiration(shareId: string, expiresAt: string | null): Promise<Share> {
    const response = await apiClient.patch<ApiResponse<Share>>(`/shares/${shareId}/expiration`, {
      expiresAt,
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to update share');
    }

    return response.data.data;
  },
};


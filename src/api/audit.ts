import apiClient from './client';
import type { ApiResponse, AuditLog, PaginatedResponse } from '../types';

interface GetAuditParams {
  page?: number;
  limit?: number;
}

export const auditApi = {
  async getMyAudit(params: GetAuditParams = {}): Promise<PaginatedResponse<AuditLog>> {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<AuditLog>>>('/audit/me', {
      params,
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to get audit logs');
    }

    return response.data.data;
  },

  async getFileAudit(fileId: string, params: GetAuditParams = {}): Promise<PaginatedResponse<AuditLog>> {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<AuditLog>>>(`/audit/file/${fileId}`, {
      params,
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to get file audit logs');
    }

    return response.data.data;
  },
};


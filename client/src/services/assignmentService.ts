import api from './api';

import type {
  ApiResponse,
  Assignment,
  CreateAssignmentRequest,
} from '../types/assignment';

const assignmentService = {
  async getAssignments(): Promise<Assignment[]> {
    const response = await api.get<ApiResponse<Assignment[]>>(
      '/assetassignments'
    );

    return response.data.data;
  },

  async assignAsset(
    data: CreateAssignmentRequest
  ): Promise<void> {
    await api.post('/assetassignments', data);
  },

  async returnAsset(assetId: string): Promise<void> {
    await api.post(`/assetassignments/${assetId}/return`);
  },
};

export default assignmentService;
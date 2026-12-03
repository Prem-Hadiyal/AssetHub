import api from './api';
import type {
  ApiResponse,
  DashboardSummary,
} from '../types/dashboard';

const dashboardService = {
  async getSummary(): Promise<DashboardSummary> {
    const response = await api.get<ApiResponse<DashboardSummary>>(
      '/dashboard/summary'
    );

    return response.data.data;
  },
};

export default dashboardService;
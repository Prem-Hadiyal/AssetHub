
import api from './api';
import type {
  ApiResponse,
  CreateMaintenanceRequest,
  MaintenanceRecord,
} from '../types/maintenance';

const maintenanceService = {
  async getMaintenanceRecords(): Promise<MaintenanceRecord[]> {
    const response = await api.get<ApiResponse<MaintenanceRecord[]>>(
      '/maintenance'
    );

    return response.data.data;
  },

  async startMaintenance(data: CreateMaintenanceRequest): Promise<void> {
    await api.post('/maintenance', data);
  },

  async completeMaintenance(
    maintenanceId: string,
    maintenanceCost?: number
  ): Promise<void> {
    await api.post(
      `/maintenance/${maintenanceId}/complete`,
      null,
      {
        params:
          maintenanceCost !== undefined
            ? { maintenanceCost }
            : undefined,
      }
    );
  },
};

export default maintenanceService;

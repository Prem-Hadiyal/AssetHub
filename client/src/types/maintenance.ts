
export interface MaintenanceRecord {
  id: string;
  assetId: string;
  assetName: string;
  issueDescription: string;
  startedAt: string;
  completedAt: string | null;
  maintenanceCost: number | null;
  isCompleted: boolean;
}

export interface CreateMaintenanceRequest {
  assetId: string;
  issueDescription: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

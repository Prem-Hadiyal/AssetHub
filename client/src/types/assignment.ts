export interface Assignment {
  id: string;
  assetId: string;
  assetName: string;
  employeeId: string;
  employeeName: string;
  assignedAt: string;
  returnedAt: string | null;
}

export interface CreateAssignmentRequest {
  assetId: string;
  employeeId: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
export interface CategoryAssetCount {
  categoryName: string;
  assetCount: number;
}

export interface DashboardAssignment {
  id: string;
  assetId: string;
  assetName: string;
  employeeId: string;
  employeeName: string;
  assignedAt: string;
  returnedAt: string | null;
}

export interface DashboardSummary {
  totalAssets: number;
  availableAssets: number;
  assignedAssets: number;
  underMaintenanceAssets: number;
  retiredAssets: number;
  totalEmployees: number;
  categoryDistribution: CategoryAssetCount[];
  recentAssignments: DashboardAssignment[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
export interface Asset {
  id: string;
  name: string;
  assetTag: string;
  serialNumber: string | null;
  categoryId: string;
  categoryName: string | null;
  purchaseDate: string;
  purchasePrice: number;
  warrantyExpiryDate: string | null;
  status: number | string;
}

export interface AssetCategory {
  id: string;
  name: string;
  description: string | null;
}

export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface CreateAssetRequest {
  name: string;
  assetTag: string;
  serialNumber: string | null;
  categoryId: string;
  purchaseDate: string;
  purchasePrice: number;
  warrantyExpiryDate: string | null;
}

export interface UpdateAssetRequest {
  name: string;
  serialNumber: string | null;
  categoryId: string;
  purchaseDate: string;
  purchasePrice: number;
  warrantyExpiryDate: string | null;
}

export interface AssetFilters {
  pageNumber: number;
  pageSize: number;
  search?: string;
  categoryId?: string;
  status?: number;
}
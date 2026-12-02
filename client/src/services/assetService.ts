import api from './api';

import type {
  ApiResponse,
  Asset,
  AssetCategory,
  AssetFilters,
  CreateAssetRequest,
  PagedResult,
  UpdateAssetRequest,
} from '../types/asset';

const assetService = {
  async getAssets(filters: AssetFilters): Promise<PagedResult<Asset>> {
    const response = await api.get<ApiResponse<PagedResult<Asset>>>(
      '/assets',
      { params: filters }
    );

    return response.data.data;
  },

  async getCategories(): Promise<AssetCategory[]> {
    const response = await api.get<ApiResponse<PagedResult<AssetCategory>>>(
      '/assetcategories',
      {
        params: {
          pageNumber: 1,
          pageSize: 100,
        },
      }
    );

    return response.data.data.items;
  },

  async createAsset(data: CreateAssetRequest): Promise<void> {
    await api.post('/assets', data);
  },

  async updateAsset(
    id: string,
    data: UpdateAssetRequest
  ): Promise<void> {
    await api.put(`/assets/${id}`, data);
  },

  async deleteAsset(id: string): Promise<void> {
    await api.delete(`/assets/${id}`);
  },
};

export default assetService;
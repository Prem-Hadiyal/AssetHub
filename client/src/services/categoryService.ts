import api from "./api";
import type { ApiResponse, AssetCategory, CreateCategoryRequest, PagedResult } from "../types/category";

const categoryService = {
  async getCategories(
    pageNumber = 1,
    pageSize = 10,
    search = "",
  ): Promise<PagedResult<AssetCategory>> {
    const response = await api.get<ApiResponse<PagedResult<AssetCategory>>>(
      "/assetcategories",
      {
        params: {
          pageNumber,
          pageSize,
          search: search || undefined,
        },
      },
    );

    return response.data.data;
  },

  async createCategory(data: CreateCategoryRequest): Promise<void> {
    await api.post("/assetcategories", data);
  },

  async deleteCategory(id: string): Promise<void> {
    await api.delete(`/assetcategories/${id}`);
  },
};

export default categoryService;

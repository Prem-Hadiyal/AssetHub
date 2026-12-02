
import api from './api';

import type {
  ApiResponse,
  CreateEmployeeRequest,
  Employee,
  PagedResult,
  UpdateEmployeeRequest,
} from '../types/employee';

export interface EmployeeFilters {
  pageNumber?: number;
  pageSize?: number;
  search?: string;
  department?: string;
  isActive?: boolean | null;
}

const employeeService = {
  async getEmployees(
    filters: EmployeeFilters
  ): Promise<PagedResult<Employee>> {
    const response = await api.get<
      ApiResponse<PagedResult<Employee>>
    >('/employees', {
      params: {
        pageNumber: filters.pageNumber ?? 1,
        pageSize: filters.pageSize ?? 10,
        search: filters.search || undefined,
        department: filters.department || undefined,
        isActive: filters.isActive ?? undefined,
      },
    });

    return response.data.data;
  },

  async createEmployee(
    data: CreateEmployeeRequest
  ): Promise<void> {
    await api.post('/employees', data);
  },

  async updateEmployee(
    id: string,
    data: UpdateEmployeeRequest
  ): Promise<void> {
    await api.put(`/employees/${id}`, data);
  },

  async deleteEmployee(id: string): Promise<void> {
    await api.delete(`/employees/${id}`);
  },
};

export default employeeService;

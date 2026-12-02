
export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  isActive: boolean;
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

export interface CreateEmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  department: string;
}

export interface UpdateEmployeeRequest
  extends CreateEmployeeRequest {
  isActive: boolean;
}

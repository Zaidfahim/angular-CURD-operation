export interface Accessory {
  id: string;
  name: string;
  description: string;
  totalQuantity: number;
  availableQuantity: number;
  cost: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AccessoryQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: keyof Accessory | '';
  sortDir?: 'asc' | 'desc' | '';
}

export interface CreateAccessoryRequest {
  name: string;
  description?: string;
  totalQuantity: number;
  availableQuantity: number;
  cost: number;
  isActive: boolean;
}

export interface UpdateAccessoryRequest extends CreateAccessoryRequest {}

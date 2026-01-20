// types/itemUom.ts

export interface ItemUom {
  name: string;
  description: string;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
}

export interface ItemUomPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface ItemUomResponse {
  code: number;
  data: ItemUom[];
  message: string;
  pagination: ItemUomPagination;
  status: string;
}

export interface ItemUomDetailResponse {
  code: number;
  status: string;
  message: string;
  data: ItemUom;
}

export interface ItemUomState {
  itemUoms: ItemUom[];
  pagination: ItemUomPagination | null;
  selectedItemUom: ItemUom | null;
  loading: boolean;
  error: string | null;
}

export interface FetchItemUomsParams {
  page?: number;
  limit?: number;
  name?: string;
}

export interface ItemUomRequest {
  name: string;
  description: string;
}

export interface ItemUomErrorResponse {
  code?: number;
  status?: string;
  message?: string;
  error?: string;
}
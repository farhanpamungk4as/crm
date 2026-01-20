// types/customerGroup.ts

export interface CustomerGroup {
  id?: number;
  name: string;
  customer_group: string;
  parent_customer_group: string;
  old_parent: string;
  created_at?: string;
  updated_at?: string;
}

export interface CustomerGroupPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchCustomerGroupParams {
  page?: number;
  limit?: number;
  name?: string;
  parent_customer_group?: string;
  customer_group?: string;
}

export interface CustomerGroupResponse {
  code: number;
  data: CustomerGroup[];
  message: string;
  pagination: CustomerGroupPagination;
  status: string;
}

export interface CustomerGroupDetailResponse {
  code: number;
  status: string;
  message: string;
  data: CustomerGroup;
}

export interface CustomerGroupState {
  customerGroups: CustomerGroup[];
  pagination: CustomerGroupPagination | null;
  selectedCustomerGroup: CustomerGroup | null;
  loading: boolean;
  error: string | null;
}

export interface CustomerGroupRequest {
  name: string;
  customer_group: string;
  parent_customer_group: string;
  old_parent: string;
}
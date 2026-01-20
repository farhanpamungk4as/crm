// types/priceList.ts

export interface PriceList {
  id?: number;
  name: string;
  enabled: number;
  price_list: string;
  currency: string;
  buying: number;
  selling: number;
  price_not_uom_dependent: number;
  division_head: string;
  division_channel: string;
  division_last_sub_channel?: string;
  created_at: string;
  updated_at: string;
}

export interface PriceListPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchPriceListParams {
  page?: number;
  limit?: number;
  name?: string;
  enabled?: number;
  currency?: string;
  buying?: number;
  selling?: number;
  division_head?: string;
  division_channel?: string;
}

export interface PriceListResponse {
  code: number;
  data: PriceList[];
  message: string;
  pagination: PriceListPagination;
  status: string;
}

export interface PriceListDetailResponse {
  code: number;
  status: string;
  message: string;
  data: PriceList;
}

export interface PriceListState {
  priceLists: PriceList[];
  pagination: PriceListPagination | null;
  selectedPriceList: PriceList | null;
  loading: boolean;
  error: string | null;
}

export interface PriceListRequest {
  name: string;
  enabled: number;
  price_list: string;
  currency: string;
  buying: number;
  selling: number;
  price_not_uom_dependent: number;
  division_head: string;
  division_channel: string;
  division_last_sub_channel?: string;
}
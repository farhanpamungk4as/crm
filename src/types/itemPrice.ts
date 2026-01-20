// types/itemPrice.ts

export interface ItemPrice {
  id?: number;
  name: string;
  item_ref: string;
  uom: string;
  item_name: string;
  price_list: string;
  selling: number;
  currency: string;
  rate: number;
  valid_from: string;
  created_at: string;
  updated_at: string;
  valid_upto: string;
}

export interface ItemPricePagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchItemPriceParams {
  page?: number;
  limit?: number;
  name?: string;
  item_ref?: string;
  item_name?: string;
  price_list?: string;
  selling?: number;
  currency?: string;
  uom?: string;
  valid_from?: string;
  as_of?: string;
}

export interface ItemPriceResponse {
  code: number;
  data: ItemPrice[];
  message: string;
  pagination: ItemPricePagination;
  status: string;
}

export interface ItemPriceDetailResponse {
  code: number;
  status: string;
  message: string;
  data: ItemPrice;
}

export interface ItemPriceState {
  itemPrices: ItemPrice[];
  pagination: ItemPricePagination | null;
  selectedItemPrice: ItemPrice | null;
  loading: boolean;
  error: string | null;
}

export interface ItemPriceRequest {
  name: string;
  item_ref: string;
  uom: string;
  item_name: string;
  price_list: string;
  selling: number;
  currency: string;
  rate: number;
  valid_from: string;
  valid_upto: string;
}
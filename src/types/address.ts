// types/address.ts

export interface Address {
  id?: number;
  name: string;
  address_title: string;
  address_type: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  county: string;
  state: string;
  country: string;
  pincode: string;
  is_primary_address: number;
  is_shipping_address: number;
  disabled: number;
  created_at?: string;
  updated_at?: string;
}

export interface AddressPagination {
  limit: number;
  page: number;
  total: number;
  total_pages: number;
}

export interface FetchAddressParams {
  page?: number;
  limit?: number;
  name?: string;
  address_type?: string;
  city?: string;
  state?: string;
  country?: string;
  is_primary_address?: number;
  is_shipping_address?: number;
  disabled?: number;
}

export interface AddressResponse {
  code: number;
  data: Address[];
  message: string;
  pagination: AddressPagination;
  status: string;
}

export interface AddressDetailResponse {
  code: number;
  status: string;
  message: string;
  data: Address;
}

export interface AddressState {
  addresses: Address[];
  pagination: AddressPagination | null;
  selectedAddress: Address | null;
  loading: boolean;
  error: string | null;
}

export interface AddressRequest {
  name: string;
  address_title: string;
  address_type: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  county: string;
  state: string;
  country: string;
  pincode: string;
  is_primary_address: number;
  is_shipping_address: number;
  disabled: number;
}
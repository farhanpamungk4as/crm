// store/selectors/customerSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectCustomerState = (state: RootState) => state.customer;

export const selectCustomers = (state: RootState) => state.customer.customers;

export const selectSelectedCustomer = (state: RootState) => state.customer.selectedCustomer;

export const selectCustomerLoading = (state: RootState) => state.customer.loading;

export const selectCustomerError = (state: RootState) => state.customer.error;

export const selectCustomerPagination = (state: RootState) => state.customer.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectCustomerByName = createSelector(
  [selectCustomers, (_state: RootState, name: string) => name],
  (customers, name) => customers.find(c => c.name === name)
);

export const selectCustomersByType = createSelector(
  [selectCustomers, (_state: RootState, customer_type: string) => customer_type],
  (customers, customer_type) => customers.filter(c => c.customer_type === customer_type)
);

export const selectCustomersByTerritory = createSelector(
  [selectCustomers, (_state: RootState, territory: string) => territory],
  (customers, territory) => customers.filter(c => c.territory_ref === territory)
);

export const selectCustomersByChannel = createSelector(
  [selectCustomers, (_state: RootState, channel: string) => channel],
  (customers, channel) => customers.filter(c => c.customer_main_channel === channel)
);

export const selectCustomersByGroup = createSelector(
  [selectCustomers, (_state: RootState, group: string) => group],
  (customers, group) => customers.filter(c => c.customer_group_ref === group)
);

export const selectCustomerCount = createSelector(
  [selectCustomers],
  (customers) => customers.length
);

export const selectActiveCustomers = createSelector(
  [selectCustomers],
  (customers) => customers.filter(c => c.disabled === 0 && c.is_frozen === 0)
);

export const selectFrozenCustomers = createSelector(
  [selectCustomers],
  (customers) => customers.filter(c => c.is_frozen === 1)
);

export const selectBlockedCustomers = createSelector(
  [selectCustomers],
  (customers) => customers.filter(c => c.is_blocked === 1)
);

export const selectUniqueCustomerTypes = createSelector(
  [selectCustomers],
  (customers) => {
    const types = customers.map(c => c.customer_type);
    return [...new Set(types)].filter(Boolean);
  }
);

export const selectUniqueTerritories = createSelector(
  [selectCustomers],
  (customers) => {
    const territories = customers.map(c => c.territory_ref);
    return [...new Set(territories)].filter(Boolean);
  }
);

export const selectUniqueChannels = createSelector(
  [selectCustomers],
  (customers) => {
    const channels = customers.map(c => c.customer_main_channel);
    return [...new Set(channels)].filter(Boolean);
  }
);

export const selectUniqueCustomerGroups = createSelector(
  [selectCustomers],
  (customers) => {
    const groups = customers.map(c => c.customer_group_ref);
    return [...new Set(groups)].filter(Boolean);
  }
);

export const selectPKPCustomers = createSelector(
  [selectCustomers],
  (customers) => customers.filter(c => c.customer_pkp === 1)
);

export const selectCustomersByBranch = createSelector(
  [selectCustomers, (_state: RootState, branch_code: string) => branch_code],
  (customers, branch_code) => customers.filter(c => c.branch_code === branch_code)
);
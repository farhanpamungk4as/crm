// store/selectors/salesInvoiceSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectSalesInvoiceState = (state: RootState) => state.salesInvoice;

export const selectSalesInvoices = (state: RootState) => state.salesInvoice.salesInvoices;

export const selectSelectedSalesInvoice = (state: RootState) =>
  state.salesInvoice.selectedSalesInvoice;

export const selectSalesInvoiceLoading = (state: RootState) => state.salesInvoice.loading;

export const selectSalesInvoiceError = (state: RootState) => state.salesInvoice.error;

export const selectSalesInvoicePagination = (state: RootState) => state.salesInvoice.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectSalesInvoiceByName = createSelector(
  [selectSalesInvoices, (_state: RootState, name: string) => name],
  (salesInvoices, name) => salesInvoices.find((si) => si.name === name)
);

export const selectSalesInvoicesByCustomer = createSelector(
  [selectSalesInvoices, (_state: RootState, customer: string) => customer],
  (salesInvoices, customer) => salesInvoices.filter((si) => si.customer === customer)
);

export const selectSalesInvoicesByBranch = createSelector(
  [selectSalesInvoices, (_state: RootState, branch: string) => branch],
  (salesInvoices, branch) => salesInvoices.filter((si) => si.branch === branch)
);

export const selectSalesInvoicesByStatus = createSelector(
  [selectSalesInvoices, (_state: RootState, status: string) => status],
  (salesInvoices, status) => salesInvoices.filter((si) => si.status === status)
);

export const selectPaidInvoices = createSelector([selectSalesInvoices], (salesInvoices) =>
  salesInvoices.filter((si) => si.status === 'Paid')
);

export const selectUnpaidInvoices = createSelector([selectSalesInvoices], (salesInvoices) =>
  salesInvoices.filter((si) => si.outstanding_amount > 0)
);

export const selectOverdueInvoices = createSelector([selectSalesInvoices], (salesInvoices) => {
  const today = new Date();
  return salesInvoices.filter(
    (si) => new Date(si.due_date) < today && si.outstanding_amount > 0
  );
});

export const selectReturnInvoices = createSelector([selectSalesInvoices], (salesInvoices) =>
  salesInvoices.filter((si) => si.is_return === 1)
);

export const selectSalesInvoiceCount = createSelector(
  [selectSalesInvoices],
  (salesInvoices) => salesInvoices.length
);

export const selectTotalGrandTotal = createSelector([selectSalesInvoices], (salesInvoices) => {
  return salesInvoices.reduce((sum, si) => sum + si.grand_total, 0);
});

export const selectTotalOutstanding = createSelector([selectSalesInvoices], (salesInvoices) => {
  return salesInvoices.reduce((sum, si) => sum + si.outstanding_amount, 0);
});

export const selectTotalPaid = createSelector([selectSalesInvoices], (salesInvoices) => {
  return salesInvoices.reduce((sum, si) => sum + (si.grand_total - si.outstanding_amount), 0);
});

export const selectUniqueBranches = createSelector([selectSalesInvoices], (salesInvoices) => {
  const branches = salesInvoices.map((si) => si.branch);
  return [...new Set(branches)].filter(Boolean).sort();
});

export const selectUniqueStatuses = createSelector([selectSalesInvoices], (salesInvoices) => {
  const statuses = salesInvoices.map((si) => si.status);
  return [...new Set(statuses)].filter(Boolean).sort();
});

export const selectInvoicesWithItems = createSelector([selectSalesInvoices], (salesInvoices) =>
  salesInvoices.filter((si) => si.items && si.items.length > 0)
);

export const selectInvoicesWithPjpHistory = createSelector(
  [selectSalesInvoices],
  (salesInvoices) =>
    salesInvoices.filter((si) => si.pjp_histories && si.pjp_histories.length > 0)
);
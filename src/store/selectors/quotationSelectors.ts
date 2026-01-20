// store/selectors/quotationSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectQuotationState = (state: RootState) => state.quotation;

export const selectQuotations = (state: RootState) => state.quotation.quotations;

export const selectSelectedQuotation = (state: RootState) => state.quotation.selectedQuotation;

export const selectQuotationLoading = (state: RootState) => state.quotation.loading;

export const selectQuotationError = (state: RootState) => state.quotation.error;

export const selectQuotationPagination = (state: RootState) => state.quotation.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectQuotationByName = createSelector(
  [selectQuotations, (_state: RootState, name: string) => name],
  (quotations, name) => quotations.find((q) => q.name === name)
);

export const selectQuotationsByCustomer = createSelector(
  [selectQuotations, (_state: RootState, customer_code: string) => customer_code],
  (quotations, customer_code) => quotations.filter((q) => q.customer_code === customer_code)
);

export const selectQuotationsByBranch = createSelector(
  [selectQuotations, (_state: RootState, branch_code: string) => branch_code],
  (quotations, branch_code) => quotations.filter((q) => q.branch_code === branch_code)
);

export const selectQuotationsByDivision = createSelector(
  [selectQuotations, (_state: RootState, division_code: string) => division_code],
  (quotations, division_code) => quotations.filter((q) => q.division_code === division_code)
);

export const selectQuotationsBySyncStatus = createSelector(
  [selectQuotations, (_state: RootState, sync_status: string) => sync_status],
  (quotations, sync_status) => quotations.filter((q) => q.sync_status === sync_status)
);

export const selectQuotationsByStockStatus = createSelector(
  [selectQuotations, (_state: RootState, stock_status: string) => stock_status],
  (quotations, stock_status) => quotations.filter((q) => q.stock_status === stock_status)
);

export const selectQuotationCount = createSelector(
  [selectQuotations],
  (quotations) => quotations.length
);

export const selectQuotationTotalAmount = createSelector([selectQuotations], (quotations) => {
  return quotations.reduce((sum, q) => sum + q.grand_total, 0);
});

export const selectQuotationTotalAfterDiscount = createSelector(
  [selectQuotations],
  (quotations) => {
    return quotations.reduce((sum, q) => sum + (q.grand_total_after_discount || 0), 0);
  }
);

export const selectUniqueCustomers = createSelector([selectQuotations], (quotations) => {
  const customers = quotations.map((q) => ({
    code: q.customer_code,
    name: q.customer_name,
  }));
  return Array.from(new Map(customers.map((c) => [c.code, c])).values());
});

export const selectUniqueBranches = createSelector([selectQuotations], (quotations) => {
  const branches = quotations.map((q) => ({
    code: q.branch_code,
    name: q.branch_name,
  }));
  return Array.from(new Map(branches.map((b) => [b.code, b])).values());
});

export const selectUniqueDivisions = createSelector([selectQuotations], (quotations) => {
  const divisions = quotations.map((q) => ({
    code: q.division_code,
    name: q.division_name,
  }));
  return Array.from(new Map(divisions.map((d) => [d.code, d])).values());
});

export const selectValidQuotations = createSelector([selectQuotations], (quotations) => {
  const today = new Date();
  return quotations.filter((q) => new Date(q.valid_till) >= today);
});

export const selectExpiredQuotations = createSelector([selectQuotations], (quotations) => {
  const today = new Date();
  return quotations.filter((q) => new Date(q.valid_till) < today);
});
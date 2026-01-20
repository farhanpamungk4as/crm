// store/selectors/invoicePrincipalSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectInvoicePrincipalState = (state: RootState) => state.invoicePrincipal;

export const selectInvoicePrincipals = (state: RootState) =>
  state.invoicePrincipal.invoicePrincipals;

export const selectSelectedInvoicePrincipal = (state: RootState) =>
  state.invoicePrincipal.selectedInvoicePrincipal;

export const selectInvoicePrincipalLoading = (state: RootState) => state.invoicePrincipal.loading;

export const selectInvoicePrincipalError = (state: RootState) => state.invoicePrincipal.error;

export const selectInvoicePrincipalPagination = (state: RootState) =>
  state.invoicePrincipal.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectInvoicePrincipalByName = createSelector(
  [selectInvoicePrincipals, (_state: RootState, name: string) => name],
  (invoicePrincipals, name) => invoicePrincipals.find((ip) => ip.name === name)
);

export const selectInvoicePrincipalsByBranch = createSelector(
  [selectInvoicePrincipals, (_state: RootState, branch_ref: string) => branch_ref],
  (invoicePrincipals, branch_ref) =>
    invoicePrincipals.filter((ip) => ip.branch_ref === branch_ref)
);

export const selectInvoicePrincipalsByCustomer = createSelector(
  [selectInvoicePrincipals, (_state: RootState, customer_ref: string) => customer_ref],
  (invoicePrincipals, customer_ref) =>
    invoicePrincipals.filter((ip) => ip.customer_ref === customer_ref)
);

export const selectInvoicePrincipalsByDivision = createSelector(
  [selectInvoicePrincipals, (_state: RootState, division_ref: string) => division_ref],
  (invoicePrincipals, division_ref) =>
    invoicePrincipals.filter((ip) => ip.division_ref === division_ref)
);

export const selectInvoicePrincipalsByMatchStatus = createSelector(
  [selectInvoicePrincipals, (_state: RootState, status: string) => status],
  (invoicePrincipals, status) =>
    invoicePrincipals.filter((ip) => ip.sales_invoice_match_status === status)
);

export const selectSynchronizedInvoicePrincipals = createSelector(
  [selectInvoicePrincipals],
  (invoicePrincipals) => invoicePrincipals.filter((ip) => ip.is_synchronized_to_erp === 1)
);

export const selectPendingSyncInvoicePrincipals = createSelector(
  [selectInvoicePrincipals],
  (invoicePrincipals) =>
    invoicePrincipals.filter(
      (ip) => ip.is_synchronizing_to_erp === 1 && ip.is_synchronized_to_erp === 0
    )
);

export const selectReconciliationInProgress = createSelector(
  [selectInvoicePrincipals],
  (invoicePrincipals) =>
    invoicePrincipals.filter((ip) => ip.is_reconciliation_in_progress === 1)
);

export const selectInvoicePrincipalCount = createSelector(
  [selectInvoicePrincipals],
  (invoicePrincipals) => invoicePrincipals.length
);

export const selectTotalGrandTotal = createSelector([selectInvoicePrincipals], (invoicePrincipals) => {
  return invoicePrincipals.reduce((sum, ip) => sum + ip.grand_total, 0);
});

export const selectTotalGrossTotal = createSelector([selectInvoicePrincipals], (invoicePrincipals) => {
  return invoicePrincipals.reduce((sum, ip) => sum + ip.gross_total, 0);
});

export const selectTotalTaxes = createSelector([selectInvoicePrincipals], (invoicePrincipals) => {
  return invoicePrincipals.reduce((sum, ip) => sum + ip.total_taxes_and_charges, 0);
});

export const selectUniqueBranches = createSelector([selectInvoicePrincipals], (invoicePrincipals) => {
  const branches = invoicePrincipals.map((ip) => ip.branch_ref);
  return [...new Set(branches)].filter(Boolean).sort();
});

export const selectUniqueDivisions = createSelector(
  [selectInvoicePrincipals],
  (invoicePrincipals) => {
    const divisions = invoicePrincipals.map((ip) => ip.division_ref);
    return [...new Set(divisions)].filter(Boolean).sort();
  }
);

export const selectUniqueMatchStatuses = createSelector(
  [selectInvoicePrincipals],
  (invoicePrincipals) => {
    const statuses = invoicePrincipals.map((ip) => ip.sales_invoice_match_status);
    return [...new Set(statuses)].filter(Boolean).sort();
  }
);

export const selectInvoicePrincipalsWithItems = createSelector(
  [selectInvoicePrincipals],
  (invoicePrincipals) => invoicePrincipals.filter((ip) => ip.items && ip.items.length > 0)
);

export const selectInvoicePrincipalsWithPromotions = createSelector(
  [selectInvoicePrincipals],
  (invoicePrincipals) => invoicePrincipals.filter((ip) => ip.promotions && ip.promotions.length > 0)
);
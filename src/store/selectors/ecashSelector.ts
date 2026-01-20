// store/selectors/eCashSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectECashState = (state: RootState) => state.eCash;

export const selectECashes = (state: RootState) => state.eCash.eCashes;

export const selectSelectedECash = (state: RootState) => state.eCash.selectedECash;

export const selectECashLoading = (state: RootState) => state.eCash.loading;

export const selectECashError = (state: RootState) => state.eCash.error;

export const selectECashPagination = (state: RootState) => state.eCash.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectECashByName = createSelector(
  [selectECashes, (_state: RootState, name: string) => name],
  (eCashes, name) => eCashes.find((e) => e.name === name)
);

export const selectECashesByBranch = createSelector(
  [selectECashes, (_state: RootState, branch_ref: string) => branch_ref],
  (eCashes, branch_ref) => eCashes.filter((e) => e.branch_ref === branch_ref)
);

export const selectECashesByCollector = createSelector(
  [selectECashes, (_state: RootState, collector_ref: string) => collector_ref],
  (eCashes, collector_ref) => eCashes.filter((e) => e.collector_ref === collector_ref)
);

export const selectECashesByDocStatus = createSelector(
  [selectECashes, (_state: RootState, docstatus_id: number) => docstatus_id],
  (eCashes, docstatus_id) => eCashes.filter((e) => e.docstatus_id === docstatus_id)
);

export const selectECashCount = createSelector([selectECashes], (eCashes) => eCashes.length);

export const selectManualECashes = createSelector([selectECashes], (eCashes) =>
  eCashes.filter((e) => e.is_created_manually === 1)
);

export const selectSyncedECashes = createSelector([selectECashes], (eCashes) =>
  eCashes.filter((e) => e.sync_status === '1')
);

export const selectPendingSyncECashes = createSelector([selectECashes], (eCashes) =>
  eCashes.filter((e) => e.sync_status === '0')
);

export const selectUniqueBranches = createSelector([selectECashes], (eCashes) => {
  const branches = eCashes.map((e) => e.branch_ref);
  return [...new Set(branches)].filter(Boolean);
});

export const selectUniqueCollectors = createSelector([selectECashes], (eCashes) => {
  const collectors = eCashes.map((e) => e.collector_ref);
  return [...new Set(collectors)].filter(Boolean);
});

export const selectECashTotalAmount = createSelector([selectECashes], (eCashes) => {
  return eCashes.reduce((sum, e) => sum + e.grand_total, 0);
});
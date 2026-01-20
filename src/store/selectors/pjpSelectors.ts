// store/selectors/pjpSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectPJPState = (state: RootState) => state.pjp;

export const selectPJPs = (state: RootState) => state.pjp.pjps;

export const selectSelectedPJP = (state: RootState) => state.pjp.selectedPJP;

export const selectPJPLoading = (state: RootState) => state.pjp.loading;

export const selectPJPError = (state: RootState) => state.pjp.error;

export const selectPJPPagination = (state: RootState) => state.pjp.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectPJPByName = createSelector(
  [selectPJPs, (_state: RootState, name: string) => name],
  (pjps, name) => pjps.find((p) => p.name === name)
);

export const selectPJPsBySalesman = createSelector(
  [selectPJPs, (_state: RootState, salesmanRef: string) => salesmanRef],
  (pjps, salesmanRef) => pjps.filter((p) => p.salesman_ref === salesmanRef)
);

export const selectPJPsByBranch = createSelector(
  [selectPJPs, (_state: RootState, branchRef: string) => branchRef],
  (pjps, branchRef) => pjps.filter((p) => p.branch_ref === branchRef)
);

export const selectPJPsByType = createSelector(
  [selectPJPs, (_state: RootState, type: string) => type],
  (pjps, type) => pjps.filter((p) => p.type === type)
);

export const selectPJPsByStatus = createSelector(
  [selectPJPs, (_state: RootState, status: string) => status],
  (pjps, status) => pjps.filter((p) => p.appending_status === status)
);

export const selectActivePJPs = createSelector([selectPJPs], (pjps) =>
  pjps.filter((p) => p.appending_status === 'Active')
);

export const selectCollectionPJPs = createSelector([selectPJPs], (pjps) =>
  pjps.filter((p) => p.type === 'Collection')
);

export const selectPJPsByDateRange = createSelector(
  [
    selectPJPs,
    (_state: RootState, fromDate: string) => fromDate,
    (_state: RootState, _fromDate: string, toDate: string) => toDate,
  ],
  (pjps, fromDate, toDate) => {
    const from = new Date(fromDate);
    const to = new Date(toDate);
    return pjps.filter((p) => {
      const pjpDate = new Date(p.date);
      return pjpDate >= from && pjpDate <= to;
    });
  }
);

export const selectPJPsWithCustomerStops = createSelector([selectPJPs], (pjps) =>
  pjps.filter((p) => p.customer_stop && p.customer_stop.length > 0)
);

export const selectPJPCount = createSelector([selectPJPs], (pjps) => pjps.length);

export const selectUniqueSalesmen = createSelector([selectPJPs], (pjps) => {
  const salesmen = pjps.map((p) => ({
    ref: p.salesman_ref,
    name: p.salesman_name,
  }));
  const uniqueMap = new Map(salesmen.map((s) => [s.ref, s]));
  return Array.from(uniqueMap.values()).sort((a, b) => a.name.localeCompare(b.name));
});

export const selectUniqueBranches = createSelector([selectPJPs], (pjps) => {
  const branches = pjps.map((p) => ({
    ref: p.branch_ref,
    name: p.branch_name,
  }));
  const uniqueMap = new Map(branches.map((b) => [b.ref, b]));
  return Array.from(uniqueMap.values()).sort((a, b) => a.name.localeCompare(b.name));
});

export const selectUniqueTypes = createSelector([selectPJPs], (pjps) => {
  const types = pjps.map((p) => p.type);
  return [...new Set(types)].filter(Boolean).sort();
});

export const selectUniqueStatuses = createSelector([selectPJPs], (pjps) => {
  const statuses = pjps.map((p) => p.appending_status);
  return [...new Set(statuses)].filter(Boolean).sort();
});

export const selectTotalCustomerStops = createSelector([selectPJPs], (pjps) => {
  return pjps.reduce((sum, p) => sum + (p.customer_stop?.length || 0), 0);
});

export const selectPJPsGroupedByDate = createSelector([selectPJPs], (pjps) => {
  return pjps.reduce(
    (acc, pjp) => {
      const date = pjp.date;
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(pjp);
      return acc;
    },
    {} as Record<string, typeof pjps>
  );
});

export const selectPJPsGroupedBySalesman = createSelector([selectPJPs], (pjps) => {
  return pjps.reduce(
    (acc, pjp) => {
      const salesmanRef = pjp.salesman_ref;
      if (!acc[salesmanRef]) {
        acc[salesmanRef] = [];
      }
      acc[salesmanRef].push(pjp);
      return acc;
    },
    {} as Record<string, typeof pjps>
  );
});
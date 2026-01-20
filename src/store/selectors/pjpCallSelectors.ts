// store/selectors/pjpCallSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectPJPCallState = (state: RootState) => state.pjpCall;

export const selectPJPCalls = (state: RootState) => state.pjpCall.pjpCalls;

export const selectSelectedPJPCall = (state: RootState) => state.pjpCall.selectedPJPCall;

export const selectPJPCallLoading = (state: RootState) => state.pjpCall.loading;

export const selectPJPCallError = (state: RootState) => state.pjpCall.error;

export const selectPJPCallPagination = (state: RootState) => state.pjpCall.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectPJPCallById = createSelector(
  [selectPJPCalls, (_state: RootState, id: number) => id],
  (pjpCalls, id) => pjpCalls.find((pc) => pc.id === id)
);

export const selectPJPCallsByCustomer = createSelector(
  [selectPJPCalls, (_state: RootState, customerRef: string) => customerRef],
  (pjpCalls, customerRef) => pjpCalls.filter((pc) => pc.customer_ref === customerRef)
);

export const selectPJPCallsByBranch = createSelector(
  [selectPJPCalls, (_state: RootState, branchRef: string) => branchRef],
  (pjpCalls, branchRef) => pjpCalls.filter((pc) => pc.branch_ref === branchRef)
);

export const selectPJPCallsByPlanId = createSelector(
  [selectPJPCalls, (_state: RootState, planId: number) => planId],
  (pjpCalls, planId) =>
    pjpCalls.filter((pc) => pc.permanent_journey_plan_id === planId)
);

export const selectPJPCallsByStopId = createSelector(
  [selectPJPCalls, (_state: RootState, stopId: number) => stopId],
  (pjpCalls, stopId) =>
    pjpCalls.filter((pc) => pc.permanent_journey_plan_stop_id === stopId)
);

export const selectPJPCallsWithQuotation = createSelector(
  [selectPJPCalls],
  (pjpCalls) => pjpCalls.filter((pc) => pc.is_quotation_created === true)
);

export const selectPJPCallsWithoutQuotation = createSelector(
  [selectPJPCalls],
  (pjpCalls) => pjpCalls.filter((pc) => pc.is_quotation_created === false)
);

export const selectPJPCallsByDateRange = createSelector(
  [
    selectPJPCalls,
    (_state: RootState, fromDate: string) => fromDate,
    (_state: RootState, _fromDate: string, toDate: string) => toDate,
  ],
  (pjpCalls, fromDate, toDate) => {
    const from = new Date(fromDate);
    const to = new Date(toDate);
    return pjpCalls.filter((pc) => {
      const checkInDate = new Date(pc.check_in_time);
      return checkInDate >= from && checkInDate <= to;
    });
  }
);

export const selectPJPCallsWithNoOrder = createSelector(
  [selectPJPCalls],
  (pjpCalls) =>
    pjpCalls.filter((pc) => pc.no_order_reason && pc.no_order_reason.trim() !== '')
);

export const selectPJPCallsWithNoCollection = createSelector(
  [selectPJPCalls],
  (pjpCalls) =>
    pjpCalls.filter(
      (pc) => pc.no_collection_reason && pc.no_collection_reason.trim() !== ''
    )
);

export const selectPJPCallCount = createSelector(
  [selectPJPCalls],
  (pjpCalls) => pjpCalls.length
);

export const selectQuotationCreatedCount = createSelector(
  [selectPJPCalls],
  (pjpCalls) => pjpCalls.filter((pc) => pc.is_quotation_created === true).length
);

export const selectQuotationNotCreatedCount = createSelector(
  [selectPJPCalls],
  (pjpCalls) => pjpCalls.filter((pc) => pc.is_quotation_created === false).length
);

export const selectUniqueCustomers = createSelector([selectPJPCalls], (pjpCalls) => {
  const customers = pjpCalls.map((pc) => ({
    ref: pc.customer_ref,
    name: pc.customer_name,
  }));
  const uniqueMap = new Map(customers.map((c) => [c.ref, c]));
  return Array.from(uniqueMap.values()).sort((a, b) => a.name.localeCompare(b.name));
});

export const selectUniqueBranches = createSelector([selectPJPCalls], (pjpCalls) => {
  const branches = pjpCalls.map((pc) => pc.branch_ref);
  return [...new Set(branches)].filter(Boolean).sort();
});

export const selectUniqueSalesPersons = createSelector([selectPJPCalls], (pjpCalls) => {
  const salesPersons = pjpCalls
    .map((pc) => ({
      ref: pc.sales_ref,
      name: pc.sales_person,
    }))
    .filter((sp) => sp.ref && sp.name);
  const uniqueMap = new Map(salesPersons.map((sp) => [sp.ref, sp]));
  return Array.from(uniqueMap.values()).sort((a, b) =>
    (a.name || '').localeCompare(b.name || '')
  );
});

export const selectAverageCallDuration = createSelector([selectPJPCalls], (pjpCalls) => {
  if (pjpCalls.length === 0) return 0;

  const totalDuration = pjpCalls.reduce((sum, pc) => {
    const checkIn = new Date(pc.check_in_time);
    const checkOut = new Date(pc.check_out_time);
    const duration = (checkOut.getTime() - checkIn.getTime()) / (1000 * 60); // in minutes
    return sum + duration;
  }, 0);

  return totalDuration / pjpCalls.length;
});

export const selectPJPCallsGroupedByCustomer = createSelector(
  [selectPJPCalls],
  (pjpCalls) => {
    return pjpCalls.reduce(
      (acc, pc) => {
        const customerRef = pc.customer_ref;
        if (!acc[customerRef]) {
          acc[customerRef] = [];
        }
        acc[customerRef].push(pc);
        return acc;
      },
      {} as Record<string, typeof pjpCalls>
    );
  }
);

export const selectPJPCallsGroupedByBranch = createSelector(
  [selectPJPCalls],
  (pjpCalls) => {
    return pjpCalls.reduce(
      (acc, pc) => {
        const branchRef = pc.branch_ref;
        if (!acc[branchRef]) {
          acc[branchRef] = [];
        }
        acc[branchRef].push(pc);
        return acc;
      },
      {} as Record<string, typeof pjpCalls>
    );
  }
);

export const selectPJPCallsGroupedByDate = createSelector([selectPJPCalls], (pjpCalls) => {
  return pjpCalls.reduce(
    (acc, pc) => {
      const date = new Date(pc.check_in_time).toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(pc);
      return acc;
    },
    {} as Record<string, typeof pjpCalls>
  );
});

export const selectTodayPJPCalls = createSelector([selectPJPCalls], (pjpCalls) => {
  const today = new Date().toISOString().split('T')[0];
  return pjpCalls.filter((pc) => {
    const callDate = new Date(pc.check_in_time).toISOString().split('T')[0];
    return callDate === today;
  });
});

export const selectPJPCallsWithLocation = createSelector([selectPJPCalls], (pjpCalls) =>
  pjpCalls.filter((pc) => pc.latitude && pc.longitude)
);
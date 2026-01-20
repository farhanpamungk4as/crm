// store/selectors/stockTakeSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectStockTakeState = (state: RootState) => state.stockTake;

export const selectStockTakes = (state: RootState) => state.stockTake.stockTakes;

export const selectSelectedStockTake = (state: RootState) => state.stockTake.selectedStockTake;

export const selectStockTakeLoading = (state: RootState) => state.stockTake.loading;

export const selectStockTakeError = (state: RootState) => state.stockTake.error;

export const selectStockTakePagination = (state: RootState) => state.stockTake.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectStockTakeByName = createSelector(
  [selectStockTakes, (_state: RootState, name: string) => name],
  (stockTakes, name) => stockTakes.find((st) => st.name === name)
);

export const selectStockTakesByWarehouse = createSelector(
  [selectStockTakes, (_state: RootState, warehouse: string) => warehouse],
  (stockTakes, warehouse) => stockTakes.filter((st) => st.warehouse === warehouse)
);

export const selectStockTakesByDivision = createSelector(
  [selectStockTakes, (_state: RootState, divisionRef: string) => divisionRef],
  (stockTakes, divisionRef) => stockTakes.filter((st) => st.division_ref === divisionRef)
);

export const selectStockTakesByStatus = createSelector(
  [selectStockTakes, (_state: RootState, status: string) => status],
  (stockTakes, status) => stockTakes.filter((st) => st.status === status)
);

export const selectDraftStockTakes = createSelector([selectStockTakes], (stockTakes) =>
  stockTakes.filter((st) => st.status === 'draft')
);

export const selectStockTakesByDateRange = createSelector(
  [
    selectStockTakes,
    (_state: RootState, fromDate: string) => fromDate,
    (_state: RootState, _fromDate: string, toDate: string) => toDate,
  ],
  (stockTakes, fromDate, toDate) => {
    const from = new Date(fromDate);
    const to = new Date(toDate);
    return stockTakes.filter((st) => {
      const transactionDate = new Date(st.transaction_date);
      return transactionDate >= from && transactionDate <= to;
    });
  }
);

export const selectStockTakesWithDetails = createSelector([selectStockTakes], (stockTakes) =>
  stockTakes.filter((st) => st.details && st.details.length > 0)
);

export const selectStockTakeCount = createSelector(
  [selectStockTakes],
  (stockTakes) => stockTakes.length
);

export const selectUniqueWarehouses = createSelector([selectStockTakes], (stockTakes) => {
  const warehouses = stockTakes.map((st) => st.warehouse);
  return [...new Set(warehouses)].filter(Boolean).sort();
});

export const selectUniqueDivisions = createSelector([selectStockTakes], (stockTakes) => {
  const divisions = stockTakes
    .map((st) => st.division_ref)
    .filter(Boolean);
  return [...new Set(divisions)].sort();
});

export const selectUniqueStatuses = createSelector([selectStockTakes], (stockTakes) => {
  const statuses = stockTakes.map((st) => st.status);
  return [...new Set(statuses)].filter(Boolean).sort();
});

export const selectTotalItems = createSelector([selectStockTakes], (stockTakes) => {
  return stockTakes.reduce((sum, st) => sum + st.total_items, 0);
});

export const selectTotalVariance = createSelector([selectStockTakes], (stockTakes) => {
  return stockTakes.reduce((sum, st) => sum + st.total_variance_qty, 0);
});

export const selectStockTakesGroupedByDate = createSelector([selectStockTakes], (stockTakes) => {
  return stockTakes.reduce(
    (acc, st) => {
      const date = st.transaction_date;
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(st);
      return acc;
    },
    {} as Record<string, typeof stockTakes>
  );
});

export const selectStockTakesGroupedByWarehouse = createSelector(
  [selectStockTakes],
  (stockTakes) => {
    return stockTakes.reduce(
      (acc, st) => {
        const warehouse = st.warehouse;
        if (!acc[warehouse]) {
          acc[warehouse] = [];
        }
        acc[warehouse].push(st);
        return acc;
      },
      {} as Record<string, typeof stockTakes>
    );
  }
);

export const selectStockTakesGroupedByStatus = createSelector(
  [selectStockTakes],
  (stockTakes) => {
    return stockTakes.reduce(
      (acc, st) => {
        const status = st.status;
        if (!acc[status]) {
          acc[status] = [];
        }
        acc[status].push(st);
        return acc;
      },
      {} as Record<string, typeof stockTakes>
    );
  }
);

export const selectStockTakeStatistics = createSelector([selectStockTakes], (stockTakes) => {
  return {
    total: stockTakes.length,
    draft: stockTakes.filter((st) => st.status === 'draft').length,
    totalItems: stockTakes.reduce((sum, st) => sum + st.total_items, 0),
    totalSystemQty: stockTakes.reduce((sum, st) => sum + st.total_system_qty, 0),
    totalPhysicalQty: stockTakes.reduce((sum, st) => sum + st.total_physical_qty, 0),
    totalVarianceQty: stockTakes.reduce((sum, st) => sum + st.total_variance_qty, 0),
  };
});
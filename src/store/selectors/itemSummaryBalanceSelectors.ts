// store/selectors/itemSummaryBalanceSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectItemSummaryBalanceState = (state: RootState) =>
  state.itemSummaryBalance;

export const selectItemSummaryBalances = (state: RootState) =>
  state.itemSummaryBalance.itemSummaryBalances;

export const selectSelectedItemSummaryBalance = (state: RootState) =>
  state.itemSummaryBalance.selectedItemSummaryBalance;

export const selectItemSummaryBalanceLoading = (state: RootState) =>
  state.itemSummaryBalance.loading;

export const selectItemSummaryBalanceError = (state: RootState) =>
  state.itemSummaryBalance.error;

export const selectItemSummaryBalancePagination = (state: RootState) =>
  state.itemSummaryBalance.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectItemSummaryBalanceById = createSelector(
  [selectItemSummaryBalances, (_state: RootState, id: number) => id],
  (balances, id) => balances.find((b) => b.id === id)
);

export const selectItemSummaryBalanceByName = createSelector(
  [selectItemSummaryBalances, (_state: RootState, name: string) => name],
  (balances, name) => balances.find((b) => b.name === name)
);

export const selectItemSummaryBalancesByWarehouse = createSelector(
  [selectItemSummaryBalances, (_state: RootState, warehouseRef: string) => warehouseRef],
  (balances, warehouseRef) => balances.filter((b) => b.warehouse_ref === warehouseRef)
);

export const selectItemSummaryBalancesByItem = createSelector(
  [selectItemSummaryBalances, (_state: RootState, itemRef: string) => itemRef],
  (balances, itemRef) => balances.filter((b) => b.item_ref === itemRef)
);

export const selectItemSummaryBalancesByUOM = createSelector(
  [selectItemSummaryBalances, (_state: RootState, uomRef: string) => uomRef],
  (balances, uomRef) => balances.filter((b) => b.uom_ref === uomRef)
);

export const selectItemSummaryBalancesWithStock = createSelector(
  [selectItemSummaryBalances],
  (balances) => balances.filter((b) => b.actual_qty > 0)
);

export const selectItemSummaryBalancesWithoutStock = createSelector(
  [selectItemSummaryBalances],
  (balances) => balances.filter((b) => b.actual_qty === 0)
);

export const selectItemSummaryBalancesWithReserved = createSelector(
  [selectItemSummaryBalances],
  (balances) => balances.filter((b) => b.reserved_qty > 0)
);

export const selectItemSummaryBalancesWithOrdered = createSelector(
  [selectItemSummaryBalances],
  (balances) => balances.filter((b) => b.ordered_qty > 0)
);

export const selectItemSummaryBalancesWithRequested = createSelector(
  [selectItemSummaryBalances],
  (balances) => balances.filter((b) => b.requested_qty > 0)
);

export const selectItemSummaryBalancesWithPlanned = createSelector(
  [selectItemSummaryBalances],
  (balances) => balances.filter((b) => b.planned_qty > 0)
);

export const selectItemSummaryBalancesLowStock = createSelector(
  [selectItemSummaryBalances, (_state: RootState, threshold: number) => threshold],
  (balances, threshold) => balances.filter((b) => b.actual_qty > 0 && b.actual_qty <= threshold)
);

export const selectItemSummaryBalancesOutOfStock = createSelector(
  [selectItemSummaryBalances],
  (balances) => balances.filter((b) => b.actual_qty === 0 && b.projected_qty <= 0)
);

export const selectItemSummaryBalanceCount = createSelector(
  [selectItemSummaryBalances],
  (balances) => balances.length
);

export const selectTotalStockValue = createSelector(
  [selectItemSummaryBalances],
  (balances) => balances.reduce((sum, b) => sum + b.stock_total_value, 0)
);

export const selectTotalActualQty = createSelector([selectItemSummaryBalances], (balances) =>
  balances.reduce((sum, b) => sum + b.actual_qty, 0)
);

export const selectTotalReservedQty = createSelector([selectItemSummaryBalances], (balances) =>
  balances.reduce((sum, b) => sum + b.reserved_qty, 0)
);

export const selectTotalOrderedQty = createSelector([selectItemSummaryBalances], (balances) =>
  balances.reduce((sum, b) => sum + b.ordered_qty, 0)
);

export const selectUniqueWarehouses = createSelector(
  [selectItemSummaryBalances],
  (balances) => {
    const warehouses = balances.map((b) => b.warehouse_ref);
    return [...new Set(warehouses)].filter(Boolean).sort();
  }
);

export const selectUniqueItems = createSelector([selectItemSummaryBalances], (balances) => {
  const items = balances.map((b) => b.item_ref);
  return [...new Set(items)].filter(Boolean).sort();
});

export const selectUniqueUOMs = createSelector([selectItemSummaryBalances], (balances) => {
  const uoms = balances.map((b) => b.uom_ref);
  return [...new Set(uoms)].filter(Boolean).sort();
});

export const selectItemSummaryBalancesGroupedByWarehouse = createSelector(
  [selectItemSummaryBalances],
  (balances) => {
    return balances.reduce(
      (acc, balance) => {
        const warehouseRef = balance.warehouse_ref;
        if (!acc[warehouseRef]) {
          acc[warehouseRef] = [];
        }
        acc[warehouseRef].push(balance);
        return acc;
      },
      {} as Record<string, typeof balances>
    );
  }
);

export const selectItemSummaryBalancesGroupedByItem = createSelector(
  [selectItemSummaryBalances],
  (balances) => {
    return balances.reduce(
      (acc, balance) => {
        const itemRef = balance.item_ref;
        if (!acc[itemRef]) {
          acc[itemRef] = [];
        }
        acc[itemRef].push(balance);
        return acc;
      },
      {} as Record<string, typeof balances>
    );
  }
);

export const selectItemSummaryBalancesGroupedByUOM = createSelector(
  [selectItemSummaryBalances],
  (balances) => {
    return balances.reduce(
      (acc, balance) => {
        const uomRef = balance.uom_ref;
        if (!acc[uomRef]) {
          acc[uomRef] = [];
        }
        acc[uomRef].push(balance);
        return acc;
      },
      {} as Record<string, typeof balances>
    );
  }
);

export const selectWarehouseStockSummary = createSelector(
  [selectItemSummaryBalances],
  (balances) => {
    const summary: Record<
      string,
      {
        warehouse: string;
        totalItems: number;
        totalActualQty: number;
        totalReservedQty: number;
        totalValue: number;
      }
    > = {};

    balances.forEach((balance) => {
      const warehouse = balance.warehouse_ref;
      if (!summary[warehouse]) {
        summary[warehouse] = {
          warehouse,
          totalItems: 0,
          totalActualQty: 0,
          totalReservedQty: 0,
          totalValue: 0,
        };
      }
      summary[warehouse].totalItems += 1;
      summary[warehouse].totalActualQty += balance.actual_qty;
      summary[warehouse].totalReservedQty += balance.reserved_qty;
      summary[warehouse].totalValue += balance.stock_total_value;
    });

    return Object.values(summary);
  }
);

export const selectItemStockSummary = createSelector(
  [selectItemSummaryBalances],
  (balances) => {
    const summary: Record<
      string,
      {
        item: string;
        totalWarehouses: number;
        totalActualQty: number;
        totalReservedQty: number;
        totalValue: number;
      }
    > = {};

    balances.forEach((balance) => {
      const item = balance.item_ref;
      if (!summary[item]) {
        summary[item] = {
          item,
          totalWarehouses: 0,
          totalActualQty: 0,
          totalReservedQty: 0,
          totalValue: 0,
        };
      }
      summary[item].totalWarehouses += 1;
      summary[item].totalActualQty += balance.actual_qty;
      summary[item].totalReservedQty += balance.reserved_qty;
      summary[item].totalValue += balance.stock_total_value;
    });

    return Object.values(summary);
  }
);

export const selectStockStatistics = createSelector(
  [selectItemSummaryBalances],
  (balances) => {
    return {
      total: balances.length,
      withStock: balances.filter((b) => b.actual_qty > 0).length,
      withoutStock: balances.filter((b) => b.actual_qty === 0).length,
      withReserved: balances.filter((b) => b.reserved_qty > 0).length,
      withOrdered: balances.filter((b) => b.ordered_qty > 0).length,
      totalActualQty: balances.reduce((sum, b) => sum + b.actual_qty, 0),
      totalReservedQty: balances.reduce((sum, b) => sum + b.reserved_qty, 0),
      totalOrderedQty: balances.reduce((sum, b) => sum + b.ordered_qty, 0),
      totalValue: balances.reduce((sum, b) => sum + b.stock_total_value, 0),
    };
  }
);
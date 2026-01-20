import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// Basic selectors
export const selectItemState = (state: RootState) => state.item;

export const selectItems = (state: RootState) => state.item.items;

export const selectSelectedItem = (state: RootState) => state.item.selectedItem;

export const selectItemLoading = (state: RootState) => state.item.loading;

export const selectItemError = (state: RootState) => state.item.error;

export const selectItemPagination = (state: RootState) => state.item.pagination;

// Memoized selectors
export const selectItemByCode = createSelector(
  [selectItems, (_state: RootState, code: string) => code],
  (items, code) => items.find((item) => item.item_code === code)
);

export const selectItemsByGroup = createSelector(
  [selectItems, (_state: RootState, group: string) => group],
  (items, group) => items.filter((item) => item.item_group === group)
);

export const selectItemCount = createSelector([selectItems], (items) => items.length);

export const selectUniqueGroups = createSelector([selectItems], (items) => {
  const groups = items.map((item) => item.item_group);
  return [...new Set(groups)].filter(Boolean);
});

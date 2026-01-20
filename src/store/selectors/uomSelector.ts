// store/selectors/itemUomSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// Basic selectors
export const selectItemUomState = (state: RootState) => state.uom;

export const selectItemUoms = (state: RootState) => state.uom.itemUoms;

export const selectSelectedItemUom = (state: RootState) => state.uom.selectedItemUom;

export const selectItemUomLoading = (state: RootState) => state.uom.loading;

export const selectItemUomError = (state: RootState) => state.uom.error;

export const selectItemUomPagination = (state: RootState) => state.uom.pagination;

// Memoized selectors
export const selectItemUomByName = createSelector(
  [selectItemUoms, (_state: RootState, name: string) => name],
  (itemUoms, name) => itemUoms.find(uom => uom.name === name)
);

export const selectItemUomCount = createSelector(
  [selectItemUoms],
  (itemUoms) => itemUoms.length
);

export const selectItemUomsByCreator = createSelector(
  [selectItemUoms, (_state: RootState, creator: string) => creator],
  (itemUoms, creator) => itemUoms.filter(uom => uom.created_by === creator)
);

export const selectRecentItemUoms = createSelector(
  [selectItemUoms],
  (itemUoms) => {
    return [...itemUoms].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ).slice(0, 5);
  }
);

export const selectItemUomsSortedByName = createSelector(
  [selectItemUoms],
  (itemUoms) => {
    return [...itemUoms].sort((a, b) => a.name.localeCompare(b.name));
  }
);

export const selectUniqueCreators = createSelector(
  [selectItemUoms],
  (itemUoms) => {
    const creators = itemUoms.map(uom => uom.created_by);
    return [...new Set(creators)].filter(Boolean);
  }
);
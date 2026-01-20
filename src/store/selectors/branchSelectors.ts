// store/selectors/branchSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// Basic selectors
export const selectBranchState = (state: RootState) => state.branch;

export const selectBranches = (state: RootState) => state.branch.branches;

export const selectSelectedBranch = (state: RootState) => state.branch.selectedBranch;

export const selectBranchLoading = (state: RootState) => state.branch.loading;

export const selectBranchError = (state: RootState) => state.branch.error;

export const selectBranchPagination = (state: RootState) => state.branch.pagination;

// Memoized selectors
export const selectBranchByCode = createSelector(
  [selectBranches, (_state: RootState, code: string) => code],
  (branches, code) => branches.find(branch => branch.code === code)
);

export const selectBranchesByRegional = createSelector(
  [selectBranches, (_state: RootState, regional: string) => regional],
  (branches, regional) => branches.filter(branch => branch.regional === regional)
);

export const selectBranchCount = createSelector(
  [selectBranches],
  (branches) => branches.length
);

export const selectUniqueRegionals = createSelector(
  [selectBranches],
  (branches) => {
    const regionals = branches.map(branch => branch.regional);
    return [...new Set(regionals)].filter(Boolean);
  }
);
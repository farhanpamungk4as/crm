// store/selectors/bankSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// Basic selectors
export const selectBankState = (state: RootState) => state.bank;

export const selectBanks = (state: RootState) => state.bank.banks;

export const selectSelectedBank = (state: RootState) => state.bank.selectedBank;

export const selectBankLoading = (state: RootState) => state.bank.loading;

export const selectBankError = (state: RootState) => state.bank.error;

export const selectBankPagination = (state: RootState) => state.bank.pagination;

// Memoized selectors
export const selectBankByName = createSelector(
  [selectBanks, (_state: RootState, name: string) => name],
  (banks, name) => banks.find(bank => bank.name === name)
);

export const selectBankCount = createSelector(
  [selectBanks],
  (banks) => banks.length
);

export const selectBanksByCreator = createSelector(
  [selectBanks, (_state: RootState, creator: string) => creator],
  (banks, creator) => banks.filter(bank => bank.created_by === creator)
);

export const selectRecentBanks = createSelector(
  [selectBanks],
  (banks) => {
    return [...banks].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ).slice(0, 5);
  }
);
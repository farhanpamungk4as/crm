// store/selectors/bankAccountSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// Basic selectors
export const selectBankAccountState = (state: RootState) => state.bankAccount;

export const selectBankAccounts = (state: RootState) => state.bankAccount.bankAccounts;

export const selectSelectedBankAccount = (state: RootState) => state.bankAccount.selectedBankAccount;

export const selectBankAccountLoading = (state: RootState) => state.bankAccount.loading;

export const selectBankAccountError = (state: RootState) => state.bankAccount.error;

export const selectBankAccountPagination = (state: RootState) => state.bankAccount.pagination;

// Memoized selectors
export const selectBankAccountByName = createSelector(
  [selectBankAccounts, (_state: RootState, name: string) => name],
  (bankAccounts, name) => bankAccounts.find(account => account.name === name)
);

export const selectBankAccountCount = createSelector(
  [selectBankAccounts],
  (bankAccounts) => bankAccounts.length
);

export const selectBankAccountsByCompany = createSelector(
  [selectBankAccounts, (_state: RootState, company: string) => company],
  (bankAccounts, company) => bankAccounts.filter(account => account.company === company)
);

export const selectCompanyAccounts = createSelector(
  [selectBankAccounts],
  (bankAccounts) => bankAccounts.filter(account => account.is_company_account)
);

export const selectDefaultAccounts = createSelector(
  [selectBankAccounts],
  (bankAccounts) => bankAccounts.filter(account => account.is_default_account)
);

export const selectBankAccountsByBranchCode = createSelector(
  [selectBankAccounts, (_state: RootState, branchCode: string) => branchCode],
  (bankAccounts, branchCode) => bankAccounts.filter(account => account.branch_code === branchCode)
);

export const selectUniqueCompanies = createSelector(
  [selectBankAccounts],
  (bankAccounts) => {
    const companies = bankAccounts.map(account => account.company);
    return [...new Set(companies)].filter(Boolean);
  }
);

export const selectUniqueBranchCodes = createSelector(
  [selectBankAccounts],
  (bankAccounts) => {
    const branches = bankAccounts.map(account => account.branch_code);
    return [...new Set(branches)].filter(Boolean);
  }
);

export const selectRecentBankAccounts = createSelector(
  [selectBankAccounts],
  (bankAccounts) => {
    return [...bankAccounts].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ).slice(0, 5);
  }
);
// store/selectors/salesTaxesAndChargesSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectSalesTaxesAndChargesState = (state: RootState) => state.salesTaxesAndCharges;

export const selectSalesTaxesAndCharges = (state: RootState) =>
  state.salesTaxesAndCharges.salesTaxesAndCharges;

export const selectSelectedSalesTaxesAndCharges = (state: RootState) =>
  state.salesTaxesAndCharges.selectedSalesTaxesAndCharges;

export const selectSalesTaxesAndChargesLoading = (state: RootState) =>
  state.salesTaxesAndCharges.loading;

export const selectSalesTaxesAndChargesError = (state: RootState) =>
  state.salesTaxesAndCharges.error;

export const selectSalesTaxesAndChargesPagination = (state: RootState) =>
  state.salesTaxesAndCharges.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================
    
export const selectSalesTaxesAndChargesByName = createSelector(
  [selectSalesTaxesAndCharges, (_state: RootState, name: string) => name],
  (salesTaxesAndCharges, name) => salesTaxesAndCharges.find((stac) => stac.name === name)
);

export const selectSalesTaxesAndChargesByCompany = createSelector(
  [selectSalesTaxesAndCharges, (_state: RootState, company: string) => company],
  (salesTaxesAndCharges, company) =>
    salesTaxesAndCharges.filter((stac) => stac.company === company)
);

export const selectDefaultSalesTaxesAndCharges = createSelector(
  [selectSalesTaxesAndCharges],
  (salesTaxesAndCharges) => salesTaxesAndCharges.filter((stac) => stac.default === 1)
);

export const selectEnabledSalesTaxesAndCharges = createSelector(
  [selectSalesTaxesAndCharges],
  (salesTaxesAndCharges) => salesTaxesAndCharges.filter((stac) => stac.disable === 0)
);

export const selectDisabledSalesTaxesAndCharges = createSelector(
  [selectSalesTaxesAndCharges],
  (salesTaxesAndCharges) => salesTaxesAndCharges.filter((stac) => stac.disable === 1)
);

export const selectSalesTaxesAndChargesCount = createSelector(
  [selectSalesTaxesAndCharges],
  (salesTaxesAndCharges) => salesTaxesAndCharges.length
);

export const selectUniqueCompanies = createSelector(
  [selectSalesTaxesAndCharges],
  (salesTaxesAndCharges) => {
    const companies = salesTaxesAndCharges.map((stac) => ({
      name: stac.company,
      abbreviation: stac.company_abbreviation,
    }));
    return Array.from(
      new Map(companies.map((c) => [c.abbreviation, c])).values()
    ).sort((a, b) => a.name.localeCompare(b.name));
  }
);

export const selectSalesTaxesAndChargesByRate = createSelector(
  [selectSalesTaxesAndCharges, (_state: RootState, rate: number) => rate],
  (salesTaxesAndCharges, rate) => salesTaxesAndCharges.filter((stac) => stac.rate === rate)
);

export const selectAverageRate = createSelector([selectSalesTaxesAndCharges], (salesTaxesAndCharges) => {
  if (salesTaxesAndCharges.length === 0) return 0;
  const totalRate = salesTaxesAndCharges.reduce((sum, stac) => sum + stac.rate, 0);
  return totalRate / salesTaxesAndCharges.length;
});

export const selectSalesTaxesAndChargesSortedByRate = createSelector(
  [selectSalesTaxesAndCharges],
  (salesTaxesAndCharges) => {
    return [...salesTaxesAndCharges].sort((a, b) => b.rate - a.rate);
  }
);
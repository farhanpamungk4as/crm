// store/selectors/priceListSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectPriceListState = (state: RootState) => state.priceList;

export const selectPriceLists = (state: RootState) => state.priceList.priceLists;

export const selectSelectedPriceList = (state: RootState) => state.priceList.selectedPriceList;

export const selectPriceListLoading = (state: RootState) => state.priceList.loading;

export const selectPriceListError = (state: RootState) => state.priceList.error;

export const selectPriceListPagination = (state: RootState) => state.priceList.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectPriceListByName = createSelector(
  [selectPriceLists, (_state: RootState, name: string) => name],
  (priceLists, name) => priceLists.find((pl) => pl.name === name)
);

export const selectEnabledPriceLists = createSelector([selectPriceLists], (priceLists) =>
  priceLists.filter((pl) => pl.enabled === 1)
);

export const selectDisabledPriceLists = createSelector([selectPriceLists], (priceLists) =>
  priceLists.filter((pl) => pl.enabled === 0)
);

export const selectBuyingPriceLists = createSelector([selectPriceLists], (priceLists) =>
  priceLists.filter((pl) => pl.buying === 1)
);

export const selectSellingPriceLists = createSelector([selectPriceLists], (priceLists) =>
  priceLists.filter((pl) => pl.selling === 1)
);

export const selectPriceListsByCurrency = createSelector(
  [selectPriceLists, (_state: RootState, currency: string) => currency],
  (priceLists, currency) => priceLists.filter((pl) => pl.currency === currency)
);

export const selectPriceListsByDivisionHead = createSelector(
  [selectPriceLists, (_state: RootState, divisionHead: string) => divisionHead],
  (priceLists, divisionHead) => priceLists.filter((pl) => pl.division_head === divisionHead)
);

export const selectPriceListsByDivisionChannel = createSelector(
  [selectPriceLists, (_state: RootState, divisionChannel: string) => divisionChannel],
  (priceLists, divisionChannel) =>
    priceLists.filter((pl) => pl.division_channel === divisionChannel)
);

export const selectUniqueCurrencies = createSelector([selectPriceLists], (priceLists) => {
  const currencies = priceLists.map((pl) => pl.currency);
  return [...new Set(currencies)].filter(Boolean).sort();
});

export const selectUniqueDivisionHeads = createSelector([selectPriceLists], (priceLists) => {
  const divisionHeads = priceLists.map((pl) => pl.division_head);
  return [...new Set(divisionHeads)].filter(Boolean).sort();
});

export const selectUniqueDivisionChannels = createSelector([selectPriceLists], (priceLists) => {
  const divisionChannels = priceLists.map((pl) => pl.division_channel);
  return [...new Set(divisionChannels)].filter(Boolean).sort();
});

export const selectPriceListCount = createSelector(
  [selectPriceLists],
  (priceLists) => priceLists.length
);

export const selectEnabledCount = createSelector(
  [selectPriceLists],
  (priceLists) => priceLists.filter((pl) => pl.enabled === 1).length
);

export const selectDisabledCount = createSelector(
  [selectPriceLists],
  (priceLists) => priceLists.filter((pl) => pl.enabled === 0).length
);

export const selectPriceListsGroupedByCurrency = createSelector(
  [selectPriceLists],
  (priceLists) => {
    return priceLists.reduce(
      (acc, priceList) => {
        const currency = priceList.currency;
        if (!acc[currency]) {
          acc[currency] = [];
        }
        acc[currency].push(priceList);
        return acc;
      },
      {} as Record<string, typeof priceLists>
    );
  }
);

export const selectPriceListsGroupedByDivisionHead = createSelector(
  [selectPriceLists],
  (priceLists) => {
    return priceLists.reduce(
      (acc, priceList) => {
        const divisionHead = priceList.division_head;
        if (!acc[divisionHead]) {
          acc[divisionHead] = [];
        }
        acc[divisionHead].push(priceList);
        return acc;
      },
      {} as Record<string, typeof priceLists>
    );
  }
);
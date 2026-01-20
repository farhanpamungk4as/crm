// store/selectors/itemPriceSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectItemPriceState = (state: RootState) => state.itemPrice;

export const selectItemPrices = (state: RootState) => state.itemPrice.itemPrices;

export const selectSelectedItemPrice = (state: RootState) => state.itemPrice.selectedItemPrice;

export const selectItemPriceLoading = (state: RootState) => state.itemPrice.loading;

export const selectItemPriceError = (state: RootState) => state.itemPrice.error;

export const selectItemPricePagination = (state: RootState) => state.itemPrice.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectItemPriceByName = createSelector(
  [selectItemPrices, (_state: RootState, name: string) => name],
  (itemPrices, name) => itemPrices.find((ip) => ip.name === name)
);

export const selectItemPricesByItemRef = createSelector(
  [selectItemPrices, (_state: RootState, itemRef: string) => itemRef],
  (itemPrices, itemRef) => itemPrices.filter((ip) => ip.item_ref === itemRef)
);

export const selectItemPricesByPriceList = createSelector(
  [selectItemPrices, (_state: RootState, priceList: string) => priceList],
  (itemPrices, priceList) => itemPrices.filter((ip) => ip.price_list === priceList)
);

export const selectItemPricesByCurrency = createSelector(
  [selectItemPrices, (_state: RootState, currency: string) => currency],
  (itemPrices, currency) => itemPrices.filter((ip) => ip.currency === currency)
);

export const selectItemPricesByUOM = createSelector(
  [selectItemPrices, (_state: RootState, uom: string) => uom],
  (itemPrices, uom) => itemPrices.filter((ip) => ip.uom === uom)
);

export const selectSellingItemPrices = createSelector([selectItemPrices], (itemPrices) =>
  itemPrices.filter((ip) => ip.selling === 1)
);

export const selectUniqueCurrencies = createSelector([selectItemPrices], (itemPrices) => {
  const currencies = itemPrices.map((ip) => ip.currency);
  return [...new Set(currencies)].filter(Boolean).sort();
});

export const selectUniquePriceLists = createSelector([selectItemPrices], (itemPrices) => {
  const priceLists = itemPrices.map((ip) => ip.price_list);
  return [...new Set(priceLists)].filter(Boolean).sort();
});

export const selectUniqueUOMs = createSelector([selectItemPrices], (itemPrices) => {
  const uoms = itemPrices.map((ip) => ip.uom);
  return [...new Set(uoms)].filter(Boolean).sort();
});

export const selectUniqueItemRefs = createSelector([selectItemPrices], (itemPrices) => {
  const itemRefs = itemPrices.map((ip) => ip.item_ref);
  return [...new Set(itemRefs)].filter(Boolean).sort();
});

export const selectItemPriceCount = createSelector(
  [selectItemPrices],
  (itemPrices) => itemPrices.length
);

export const selectAverageRate = createSelector([selectItemPrices], (itemPrices) => {
  if (itemPrices.length === 0) return 0;
  const totalRate = itemPrices.reduce((sum, ip) => sum + ip.rate, 0);
  return totalRate / itemPrices.length;
});

export const selectItemPricesGroupedByPriceList = createSelector(
  [selectItemPrices],
  (itemPrices) => {
    return itemPrices.reduce(
      (acc, itemPrice) => {
        const priceList = itemPrice.price_list;
        if (!acc[priceList]) {
          acc[priceList] = [];
        }
        acc[priceList].push(itemPrice);
        return acc;
      },
      {} as Record<string, typeof itemPrices>
    );
  }
);

export const selectItemPricesGroupedByCurrency = createSelector(
  [selectItemPrices],
  (itemPrices) => {
    return itemPrices.reduce(
      (acc, itemPrice) => {
        const currency = itemPrice.currency;
        if (!acc[currency]) {
          acc[currency] = [];
        }
        acc[currency].push(itemPrice);
        return acc;
      },
      {} as Record<string, typeof itemPrices>
    );
  }
);

export const selectItemPricesGroupedByItem = createSelector([selectItemPrices], (itemPrices) => {
  return itemPrices.reduce(
    (acc, itemPrice) => {
      const itemRef = itemPrice.item_ref;
      if (!acc[itemRef]) {
        acc[itemRef] = [];
      }
      acc[itemRef].push(itemPrice);
      return acc;
    },
    {} as Record<string, typeof itemPrices>
  );
});

export const selectHighestRate = createSelector([selectItemPrices], (itemPrices) => {
  if (itemPrices.length === 0) return 0;
  return Math.max(...itemPrices.map((ip) => ip.rate));
});

export const selectLowestRate = createSelector([selectItemPrices], (itemPrices) => {
  if (itemPrices.length === 0) return 0;
  return Math.min(...itemPrices.map((ip) => ip.rate));
});
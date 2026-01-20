// store/selectors/addressSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectAddressState = (state: RootState) => state.address;

export const selectAddresses = (state: RootState) => state.address.addresses;

export const selectSelectedAddress = (state: RootState) => state.address.selectedAddress;

export const selectAddressLoading = (state: RootState) => state.address.loading;

export const selectAddressError = (state: RootState) => state.address.error;

export const selectAddressPagination = (state: RootState) => state.address.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectAddressById = createSelector(
  [selectAddresses, (_state: RootState, id: number) => id],
  (addresses, id) => addresses.find((a) => a.id === id)
);

export const selectAddressByName = createSelector(
  [selectAddresses, (_state: RootState, name: string) => name],
  (addresses, name) => addresses.find((a) => a.name === name)
);

export const selectAddressesByType = createSelector(
  [selectAddresses, (_state: RootState, type: string) => type],
  (addresses, type) => addresses.filter((a) => a.address_type === type)
);

export const selectBillingAddresses = createSelector([selectAddresses], (addresses) =>
  addresses.filter((a) => a.address_type === 'Billing')
);

export const selectShippingAddresses = createSelector([selectAddresses], (addresses) =>
  addresses.filter((a) => a.address_type === 'Shipping')
);

export const selectAddressesByCity = createSelector(
  [selectAddresses, (_state: RootState, city: string) => city],
  (addresses, city) => addresses.filter((a) => a.city === city)
);

export const selectAddressesByState = createSelector(
  [selectAddresses, (_state: RootState, state: string) => state],
  (addresses, state) => addresses.filter((a) => a.state === state)
);

export const selectAddressesByCountry = createSelector(
  [selectAddresses, (_state: RootState, country: string) => country],
  (addresses, country) => addresses.filter((a) => a.country === country)
);

export const selectPrimaryAddresses = createSelector([selectAddresses], (addresses) =>
  addresses.filter((a) => a.is_primary_address === 1)
);

export const selectShippingEnabledAddresses = createSelector(
  [selectAddresses],
  (addresses) => addresses.filter((a) => a.is_shipping_address === 1)
);

export const selectEnabledAddresses = createSelector([selectAddresses], (addresses) =>
  addresses.filter((a) => a.disabled === 0)
);

export const selectDisabledAddresses = createSelector([selectAddresses], (addresses) =>
  addresses.filter((a) => a.disabled === 1)
);

export const selectAddressByTitle = createSelector(
  [selectAddresses, (_state: RootState, title: string) => title],
  (addresses, title) => addresses.filter((a) => a.address_title === title)
);

export const selectAddressCount = createSelector(
  [selectAddresses],
  (addresses) => addresses.length
);

export const selectBillingAddressCount = createSelector(
  [selectBillingAddresses],
  (billingAddresses) => billingAddresses.length
);

export const selectShippingAddressCount = createSelector(
  [selectShippingAddresses],
  (shippingAddresses) => shippingAddresses.length
);

export const selectEnabledAddressCount = createSelector(
  [selectEnabledAddresses],
  (enabledAddresses) => enabledAddresses.length
);

export const selectDisabledAddressCount = createSelector(
  [selectDisabledAddresses],
  (disabledAddresses) => disabledAddresses.length
);

export const selectUniqueCities = createSelector([selectAddresses], (addresses) => {
  const cities = addresses.map((a) => a.city);
  return [...new Set(cities)].filter(Boolean).sort();
});

export const selectUniqueStates = createSelector([selectAddresses], (addresses) => {
  const states = addresses.map((a) => a.state);
  return [...new Set(states)].filter(Boolean).sort();
});

export const selectUniqueCountries = createSelector([selectAddresses], (addresses) => {
  const countries = addresses.map((a) => a.country);
  return [...new Set(countries)].filter(Boolean).sort();
});

export const selectUniqueAddressTypes = createSelector([selectAddresses], (addresses) => {
  const types = addresses.map((a) => a.address_type);
  return [...new Set(types)].filter(Boolean).sort();
});

export const selectAddressesGroupedByCity = createSelector(
  [selectAddresses],
  (addresses) => {
    return addresses.reduce(
      (acc, address) => {
        const city = address.city;
        if (!acc[city]) {
          acc[city] = [];
        }
        acc[city].push(address);
        return acc;
      },
      {} as Record<string, typeof addresses>
    );
  }
);

export const selectAddressesGroupedByState = createSelector(
  [selectAddresses],
  (addresses) => {
    return addresses.reduce(
      (acc, address) => {
        const state = address.state;
        if (!acc[state]) {
          acc[state] = [];
        }
        acc[state].push(address);
        return acc;
      },
      {} as Record<string, typeof addresses>
    );
  }
);

export const selectAddressesGroupedByCountry = createSelector(
  [selectAddresses],
  (addresses) => {
    return addresses.reduce(
      (acc, address) => {
        const country = address.country;
        if (!acc[country]) {
          acc[country] = [];
        }
        acc[country].push(address);
        return acc;
      },
      {} as Record<string, typeof addresses>
    );
  }
);

export const selectAddressesGroupedByType = createSelector(
  [selectAddresses],
  (addresses) => {
    return addresses.reduce(
      (acc, address) => {
        const type = address.address_type;
        if (!acc[type]) {
          acc[type] = [];
        }
        acc[type].push(address);
        return acc;
      },
      {} as Record<string, typeof addresses>
    );
  }
);

export const selectCityAddressCount = createSelector([selectAddresses], (addresses) => {
  const cityCount: Record<string, { city: string; count: number }> = {};

  addresses.forEach((address) => {
    const city = address.city;
    if (!cityCount[city]) {
      cityCount[city] = {
        city,
        count: 0,
      };
    }
    cityCount[city].count += 1;
  });

  return Object.values(cityCount).sort((a, b) => b.count - a.count);
});

export const selectStateAddressCount = createSelector([selectAddresses], (addresses) => {
  const stateCount: Record<string, { state: string; count: number }> = {};

  addresses.forEach((address) => {
    const state = address.state;
    if (!stateCount[state]) {
      stateCount[state] = {
        state,
        count: 0,
      };
    }
    stateCount[state].count += 1;
  });

  return Object.values(stateCount).sort((a, b) => b.count - a.count);
});

export const selectAddressStatistics = createSelector([selectAddresses], (addresses) => {
  return {
    total: addresses.length,
    billing: addresses.filter((a) => a.address_type === 'Billing').length,
    shipping: addresses.filter((a) => a.address_type === 'Shipping').length,
    primary: addresses.filter((a) => a.is_primary_address === 1).length,
    shippingEnabled: addresses.filter((a) => a.is_shipping_address === 1).length,
    enabled: addresses.filter((a) => a.disabled === 0).length,
    disabled: addresses.filter((a) => a.disabled === 1).length,
    uniqueCities: new Set(addresses.map((a) => a.city)).size,
    uniqueStates: new Set(addresses.map((a) => a.state)).size,
    uniqueCountries: new Set(addresses.map((a) => a.country)).size,
  };
});

export const selectRecentlyCreatedAddresses = createSelector(
  [selectAddresses],
  (addresses) => {
    return addresses
      .filter((a) => a.created_at)
      .sort((a, b) => {
        const dateA = new Date(a.created_at || 0);
        const dateB = new Date(b.created_at || 0);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 10);
  }
);

export const selectRecentlyUpdatedAddresses = createSelector(
  [selectAddresses],
  (addresses) => {
    return addresses
      .filter((a) => a.updated_at)
      .sort((a, b) => {
        const dateA = new Date(a.updated_at || 0);
        const dateB = new Date(b.updated_at || 0);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 10);
  }
);

export const selectAddressesByPincode = createSelector(
  [selectAddresses, (_state: RootState, pincode: string) => pincode],
  (addresses, pincode) => addresses.filter((a) => a.pincode === pincode)
);

export const selectAddressFullText = createSelector(
  [selectAddresses, (_state: RootState, id: number) => id],
  (addresses, id) => {
    const address = addresses.find((a) => a.id === id);
    if (!address) return '';

    const parts = [
      address.address_line1,
      address.address_line2,
      address.county,
      address.city,
      address.state,
      address.country,
      address.pincode,
    ].filter(Boolean);

    return parts.join(', ');
  }
);
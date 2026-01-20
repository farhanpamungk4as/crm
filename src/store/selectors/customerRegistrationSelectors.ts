// store/selectors/customerRegistrationSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectCustomerRegistrationState = (state: RootState) =>
  state.customerRegistration;

export const selectCustomerRegistrations = (state: RootState) =>
  state.customerRegistration.customerRegistrations;

export const selectSelectedCustomerRegistration = (state: RootState) =>
  state.customerRegistration.selectedCustomerRegistration;

export const selectCustomerRegistrationLoading = (state: RootState) =>
  state.customerRegistration.loading;

export const selectCustomerRegistrationError = (state: RootState) =>
  state.customerRegistration.error;

export const selectCustomerRegistrationPagination = (state: RootState) =>
  state.customerRegistration.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectCustomerRegistrationByName = createSelector(
  [selectCustomerRegistrations, (_state: RootState, name: string) => name],
  (customerRegistrations, name) =>
    customerRegistrations.find((cr) => cr.name === name)
);

export const selectCustomerRegistrationsByBranch = createSelector(
  [selectCustomerRegistrations, (_state: RootState, branchCode: string) => branchCode],
  (customerRegistrations, branchCode) =>
    customerRegistrations.filter((cr) => cr.branch_code === branchCode)
);

export const selectCustomerRegistrationsByType = createSelector(
  [selectCustomerRegistrations, (_state: RootState, type: string) => type],
  (customerRegistrations, type) =>
    customerRegistrations.filter((cr) => cr.customer_type === type)
);

export const selectCustomerRegistrationsByGroup = createSelector(
  [selectCustomerRegistrations, (_state: RootState, group: string) => group],
  (customerRegistrations, group) =>
    customerRegistrations.filter((cr) => cr.customer_group === group)
);

export const selectCustomerRegistrationsByTerritory = createSelector(
  [selectCustomerRegistrations, (_state: RootState, territory: string) => territory],
  (customerRegistrations, territory) =>
    customerRegistrations.filter((cr) => cr.territory === territory)
);

export const selectCustomerRegistrationsByWorkflowState = createSelector(
  [selectCustomerRegistrations, (_state: RootState, state: string) => state],
  (customerRegistrations, workflowState) =>
    customerRegistrations.filter((cr) => cr.workflow_state === workflowState)
);

export const selectDraftCustomerRegistrations = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) =>
    customerRegistrations.filter((cr) => cr.workflow_state === 'Draft')
);

export const selectApprovedCustomerRegistrations = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) =>
    customerRegistrations.filter((cr) => cr.workflow_state === 'Approved')
);

export const selectPKPCustomerRegistrations = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) =>
    customerRegistrations.filter((cr) => cr.customer_pkp === 1)
);

export const selectCustomerRegistrationsByDateRange = createSelector(
  [
    selectCustomerRegistrations,
    (_state: RootState, fromDate: string) => fromDate,
    (_state: RootState, _fromDate: string, toDate: string) => toDate,
  ],
  (customerRegistrations, fromDate, toDate) => {
    const from = new Date(fromDate);
    const to = new Date(toDate);
    return customerRegistrations.filter((cr) => {
      const regDate = new Date(cr.registration_date);
      return regDate >= from && regDate <= to;
    });
  }
);

export const selectCustomerRegistrationsWithDivisions = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) =>
    customerRegistrations.filter((cr) => cr.divisions && cr.divisions.length > 0)
);

export const selectCustomerRegistrationsWithItems = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) =>
    customerRegistrations.filter((cr) => cr.items && cr.items.length > 0)
);

export const selectCustomerRegistrationCount = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) => customerRegistrations.length
);

export const selectUniqueBranches = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) => {
    const branches = customerRegistrations.map((cr) => ({
      code: cr.branch_code,
      name: cr.branch_name,
    }));
    const uniqueMap = new Map(branches.map((b) => [b.code, b]));
    return Array.from(uniqueMap.values()).sort((a, b) =>
      (a.name ?? '').localeCompare(b.name ?? '')
    );
  }
);

export const selectUniqueCustomerTypes = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) => {
    const types = customerRegistrations.map((cr) => cr.customer_type);
    return [...new Set(types)].filter(Boolean).sort();
  }
);

export const selectUniqueCustomerGroups = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) => {
    const groups = customerRegistrations.map((cr) => cr.customer_group);
    return [...new Set(groups)].filter(Boolean).sort();
  }
);

export const selectUniqueTerritories = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) => {
    const territories = customerRegistrations.map((cr) => cr.territory);
    return [...new Set(territories)].filter(Boolean).sort();
  }
);

export const selectUniqueWorkflowStates = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) => {
    const states = customerRegistrations.map((cr) => cr.workflow_state);
    return [...new Set(states)].filter(Boolean).sort();
  }
);

export const selectTotalAmount = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) => {
    return customerRegistrations.reduce(
      (sum, cr) => sum + (cr.total_amount || 0),
      0
    );
  }
);

export const selectTotalGrandTotal = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) => {
    return customerRegistrations.reduce(
      (sum, cr) => sum + (cr.grand_total || 0),
      0
    );
  }
);

export const selectCustomerRegistrationsGroupedByBranch = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) => {
    return customerRegistrations.reduce(
      (acc, cr) => {
        const branchCode = cr.branch_code;
        if (!acc[branchCode]) {
          acc[branchCode] = [];
        }
        acc[branchCode].push(cr);
        return acc;
      },
      {} as Record<string, typeof customerRegistrations>
    );
  }
);

export const selectCustomerRegistrationsGroupedByType = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) => {
    return customerRegistrations.reduce(
      (acc, cr) => {
        const type = cr.customer_type;
        if (!acc[type]) {
          acc[type] = [];
        }
        acc[type].push(cr);
        return acc;
      },
      {} as Record<string, typeof customerRegistrations>
    );
  }
);

export const selectCustomerRegistrationsGroupedByTerritory = createSelector(
  [selectCustomerRegistrations],
  (customerRegistrations) => {
    return customerRegistrations.reduce(
      (acc, cr) => {
        const territory = cr.territory;
        if (!acc[territory]) {
          acc[territory] = [];
        }
        acc[territory].push(cr);
        return acc;
      },
      {} as Record<string, typeof customerRegistrations>
    );
  }
);
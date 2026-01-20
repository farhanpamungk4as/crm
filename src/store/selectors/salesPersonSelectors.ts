// store/selectors/salesPersonSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectSalesPersonState = (state: RootState) => state.salesPerson;

export const selectSalesPersons = (state: RootState) => state.salesPerson.salesPersons;

export const selectSelectedSalesPerson = (state: RootState) => state.salesPerson.selectedSalesPerson;

export const selectSalesPersonLoading = (state: RootState) => state.salesPerson.loading;

export const selectSalesPersonError = (state: RootState) => state.salesPerson.error;

export const selectSalesPersonPagination = (state: RootState) => state.salesPerson.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectSalesPersonByName = createSelector(
  [selectSalesPersons, (_state: RootState, name: string) => name],
  (salesPersons, name) => salesPersons.find((sp) => sp.name === name)
);

export const selectSalesPersonsByBranch = createSelector(
  [selectSalesPersons, (_state: RootState, branch_code: string) => branch_code],
  (salesPersons, branch_code) => salesPersons.filter((sp) => sp.branch_code === branch_code)
);

export const selectSalesPersonsByDepartment = createSelector(
  [selectSalesPersons, (_state: RootState, department: string) => department],
  (salesPersons, department) => salesPersons.filter((sp) => sp.department === department)
);

export const selectSalesPersonsByParent = createSelector(
  [selectSalesPersons, (_state: RootState, parent: string) => parent],
  (salesPersons, parent) => salesPersons.filter((sp) => sp.parent_sales_person === parent)
);

export const selectSalesPersonCount = createSelector(
  [selectSalesPersons],
  (salesPersons) => salesPersons.length
);

export const selectSalesPersonsWithDivisions = createSelector(
  [selectSalesPersons],
  (salesPersons) => salesPersons.filter((sp) => sp.divisions && sp.divisions.length > 0)
);

export const selectSalesPersonsWithoutDivisions = createSelector(
  [selectSalesPersons],
  (salesPersons) => salesPersons.filter((sp) => !sp.divisions || sp.divisions.length === 0)
);

export const selectUniqueBranches = createSelector([selectSalesPersons], (salesPersons) => {
  const branches = salesPersons.map((sp) => sp.branch_code);
  return [...new Set(branches)].filter(Boolean).sort();
});

export const selectUniqueDepartments = createSelector([selectSalesPersons], (salesPersons) => {
  const departments = salesPersons.map((sp) => sp.department);
  return [...new Set(departments)].filter(Boolean).sort();
});

export const selectUniqueParentSalesPersons = createSelector(
  [selectSalesPersons],
  (salesPersons) => {
    const parents = salesPersons.map((sp) => sp.parent_sales_person);
    return [...new Set(parents)].filter(Boolean).sort();
  }
);

export const selectSalesPersonsByEmployee = createSelector(
  [selectSalesPersons, (_state: RootState, employee_code: string) => employee_code],
  (salesPersons, employee_code) => salesPersons.find((sp) => sp.employee_code === employee_code)
);

export const selectSalesPersonDivisionCount = createSelector(
  [selectSalesPersons],
  (salesPersons) => {
    return salesPersons.reduce((acc, sp) => {
      acc[sp.name] = sp.divisions?.length || 0;
      return acc;
    }, {} as Record<string, number>);
  }
);
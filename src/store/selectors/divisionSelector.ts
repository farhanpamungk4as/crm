import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectDivisionState = (state: RootState) => state.division;

export const selectDivisions = (state: RootState) => state.division.divisions;

export const selectSelectedDivision = (state: RootState) => state.division.selectedDivision;

export const selectDivisionLoading = (state: RootState) => state.division.loading;

export const selectDivisionError = (state: RootState) => state.division.error;

export const selectDivisionPagination = (state: RootState) => state.division.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectDivisionByName = createSelector(
  [selectDivisions, (_state: RootState, name: string) => name],
  (divisions, name) => divisions.find(d => d.name === name)
);

export const selectDivisionByCode = createSelector(
  [selectDivisions, (_state: RootState, division_code: string) => division_code],
  (divisions, division_code) => divisions.find(d => d.division_code === division_code)
);

export const selectDivisionByCompany = createSelector(
  [selectDivisions, (_state: RootState, company_name: string) => company_name],
  (divisions, company_name) => divisions.filter(d => d.company_name === company_name)
);

export const selectDivisionCount = createSelector(
  [selectDivisions],
  (divisions) => divisions.length
);

export const selectUniqueCompanyNames = createSelector(
  [selectDivisions],
  (divisions) => {
    const companies = divisions.map(d => d.company_name);
    return [...new Set(companies)].filter(Boolean);
  }
);

// TAMBAHKAN: Selector untuk filter channels
export const selectChannelsByParentDivision = createSelector(
  [selectDivisions, (_state: RootState, parentDivision: string) => parentDivision],
  (divisions, parentDivision) => 
    divisions.filter(d => 
      d.sub_channel === 'channel' && 
      d.parent_division === parentDivision
    )
);

// TAMBAHKAN: Selector untuk filter segments
export const selectSegmentsByChannelAndParent = createSelector(
  [
    selectDivisions, 
    (_state: RootState, params: { channel: string; parent_division: string }) => params
  ],
  (divisions, params) => 
    divisions.filter(d => 
      d.channel === params.channel && 
      d.parent_division === params.parent_division
    )
);
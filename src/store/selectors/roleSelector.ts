import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// Basic selectors
export const selectRoleState = (state: RootState) => state.role;

export const selectRoles = (state: RootState) => state.role.roles;

export const selectSelectedRole = (state: RootState) => state.role.selectedRole;

export const selectRoleLoading = (state: RootState) => state.role.loading;

export const selectRoleError = (state: RootState) => state.role.error;

export const selectRolePagination = (state: RootState) => state.role.pagination;

// Memoized selectors
export const selectRoleByCode = createSelector(
  [selectRoles, (_state: RootState, code: string) => code],
  (roles, code) => roles.find((r) => r.code === code)
);

export const selectActiveRoles = createSelector([selectRoles], (roles) =>
  roles.filter((r) => r.is_active === 1)
);

export const selectRoleCount = createSelector([selectRoles], (roles) => roles.length);

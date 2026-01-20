// store/selectors/userPermissionSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectUserPermissionState = (state: RootState) => state.userPermission;

export const selectUserPermissions = (state: RootState) =>
  state.userPermission.userPermissions;

export const selectSelectedUserPermission = (state: RootState) =>
  state.userPermission.selectedUserPermission;

export const selectUserPermissionLoading = (state: RootState) =>
  state.userPermission.loading;

export const selectUserPermissionError = (state: RootState) =>
  state.userPermission.error;

export const selectUserPermissionPagination = (state: RootState) =>
  state.userPermission.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectUserPermissionByName = createSelector(
  [selectUserPermissions, (_state: RootState, name: string) => name],
  (permissions, name) => permissions.find((p) => p.name === name)
);

export const selectUserPermissionsByUser = createSelector(
  [selectUserPermissions, (_state: RootState, userRef: string) => userRef],
  (permissions, userRef) =>
    permissions.filter(
      (p) => p.user_ref === userRef || p.user_code === userRef
    )
);

export const selectUserPermissionsByAllow = createSelector(
  [selectUserPermissions, (_state: RootState, allow: string) => allow],
  (permissions, allow) => permissions.filter((p) => p.allow === allow)
);

export const selectTerritoryPermissions = createSelector(
  [selectUserPermissions],
  (permissions) => permissions.filter((p) => p.allow === 'Territory')
);

export const selectCustomerPermissions = createSelector(
  [selectUserPermissions],
  (permissions) => permissions.filter((p) => p.allow === 'Customer')
);

export const selectBranchPermissions = createSelector([selectUserPermissions], (permissions) =>
  permissions.filter((p) => p.allow === 'Branch')
);

export const selectWarehousePermissions = createSelector(
  [selectUserPermissions],
  (permissions) => permissions.filter((p) => p.allow === 'Warehouse')
);

export const selectUserPermissionsByValue = createSelector(
  [selectUserPermissions, (_state: RootState, value: string) => value],
  (permissions, value) => permissions.filter((p) => p.for_value === value)
);

export const selectDefaultPermissions = createSelector(
  [selectUserPermissions],
  (permissions) => permissions.filter((p) => p.is_default === 1)
);

export const selectNonDefaultPermissions = createSelector(
  [selectUserPermissions],
  (permissions) => permissions.filter((p) => p.is_default === 0)
);

export const selectApplyToAllDoctypesPermissions = createSelector(
  [selectUserPermissions],
  (permissions) => permissions.filter((p) => p.apply_to_all_doctypes === 1)
);

export const selectSpecificDoctypePermissions = createSelector(
  [selectUserPermissions],
  (permissions) => permissions.filter((p) => p.apply_to_all_doctypes === 0)
);

export const selectHideDescendantsPermissions = createSelector(
  [selectUserPermissions],
  (permissions) => permissions.filter((p) => p.hide_descendants === 1)
);

export const selectUserPermissionsByUserAndAllow = createSelector(
  [
    selectUserPermissions,
    (_state: RootState, userRef: string) => userRef,
    (_state: RootState, _userRef: string, allow: string) => allow,
  ],
  (permissions, userRef, allow) =>
    permissions.filter(
      (p) => (p.user_ref === userRef || p.user_code === userRef) && p.allow === allow
    )
);

export const selectUserPermissionCount = createSelector(
  [selectUserPermissions],
  (permissions) => permissions.length
);

export const selectUniqueUsers = createSelector([selectUserPermissions], (permissions) => {
  const users = permissions.map((p) => p.user_ref || p.user_code).filter(Boolean);
  return [...new Set(users)].sort();
});

export const selectUniqueAllowTypes = createSelector(
  [selectUserPermissions],
  (permissions) => {
    const types = permissions.map((p) => p.allow);
    return [...new Set(types)].filter(Boolean).sort();
  }
);

export const selectUniqueForValues = createSelector(
  [selectUserPermissions],
  (permissions) => {
    const values = permissions.map((p) => p.for_value);
    return [...new Set(values)].filter(Boolean).sort();
  }
);

export const selectUserPermissionsGroupedByUser = createSelector(
  [selectUserPermissions],
  (permissions) => {
    return permissions.reduce(
      (acc, perm) => {
        const user = perm.user_ref || perm.user_code || 'unknown';
        if (!acc[user]) {
          acc[user] = [];
        }
        acc[user].push(perm);
        return acc;
      },
      {} as Record<string, typeof permissions>
    );
  }
);

export const selectUserPermissionsGroupedByAllow = createSelector(
  [selectUserPermissions],
  (permissions) => {
    return permissions.reduce(
      (acc, perm) => {
        const allow = perm.allow;
        if (!acc[allow]) {
          acc[allow] = [];
        }
        acc[allow].push(perm);
        return acc;
      },
      {} as Record<string, typeof permissions>
    );
  }
);

export const selectUserPermissionsGroupedByValue = createSelector(
  [selectUserPermissions],
  (permissions) => {
    return permissions.reduce(
      (acc, perm) => {
        const value = perm.for_value;
        if (!acc[value]) {
          acc[value] = [];
        }
        acc[value].push(perm);
        return acc;
      },
      {} as Record<string, typeof permissions>
    );
  }
);

export const selectUserCount = createSelector([selectUserPermissions], (permissions) => {
  const userCount: Record<string, { user: string; count: number }> = {};

  permissions.forEach((perm) => {
    const user = perm.user_ref || perm.user_code || 'unknown';
    if (!userCount[user]) {
      userCount[user] = {
        user,
        count: 0,
      };
    }
    userCount[user].count += 1;
  });

  return Object.values(userCount).sort((a, b) => b.count - a.count);
});

export const selectAllowTypeCount = createSelector(
  [selectUserPermissions],
  (permissions) => {
    const typeCount: Record<string, { type: string; count: number }> = {};

    permissions.forEach((perm) => {
      const type = perm.allow;
      if (!typeCount[type]) {
        typeCount[type] = {
          type,
          count: 0,
        };
      }
      typeCount[type].count += 1;
    });

    return Object.values(typeCount).sort((a, b) => b.count - a.count);
  }
);

export const selectValueCount = createSelector([selectUserPermissions], (permissions) => {
  const valueCount: Record<string, { value: string; count: number }> = {};

  permissions.forEach((perm) => {
    const value = perm.for_value;
    if (!valueCount[value]) {
      valueCount[value] = {
        value,
        count: 0,
      };
    }
    valueCount[value].count += 1;
  });

  return Object.values(valueCount).sort((a, b) => b.count - a.count);
});

export const selectUserPermissionStatistics = createSelector(
  [selectUserPermissions],
  (permissions) => {
    return {
      total: permissions.length,
      defaultPermissions: permissions.filter((p) => p.is_default === 1).length,
      applyToAll: permissions.filter((p) => p.apply_to_all_doctypes === 1).length,
      hideDescendants: permissions.filter((p) => p.hide_descendants === 1).length,
      uniqueUsers: new Set(
        permissions.map((p) => p.user_ref || p.user_code).filter(Boolean)
      ).size,
      uniqueTypes: new Set(permissions.map((p) => p.allow)).size,
      uniqueValues: new Set(permissions.map((p) => p.for_value)).size,
      territory: permissions.filter((p) => p.allow === 'Territory').length,
      customer: permissions.filter((p) => p.allow === 'Customer').length,
      branch: permissions.filter((p) => p.allow === 'Branch').length,
      warehouse: permissions.filter((p) => p.allow === 'Warehouse').length,
    };
  }
);

export const selectRecentUserPermissions = createSelector(
  [selectUserPermissions],
  (permissions) => {
    return permissions
      .slice()
      .sort((a, b) => {
        const dateA = new Date(a.created_at);
        const dateB = new Date(b.created_at);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 10);
  }
);

export const selectTodayUserPermissions = createSelector(
  [selectUserPermissions],
  (permissions) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return permissions.filter((perm) => {
      const permDate = new Date(perm.created_at);
      permDate.setHours(0, 0, 0, 0);
      return permDate.getTime() === today.getTime();
    });
  }
);

export const selectUserPermissionsByDateRange = createSelector(
  [
    selectUserPermissions,
    (_state: RootState, fromDate: string) => fromDate,
    (_state: RootState, _fromDate: string, toDate: string) => toDate,
  ],
  (permissions, fromDate, toDate) => {
    const from = new Date(fromDate);
    const to = new Date(toDate);
    return permissions.filter((perm) => {
      const permDate = new Date(perm.created_at);
      return permDate >= from && permDate <= to;
    });
  }
);
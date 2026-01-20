// store/selectors/userSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectUserState = (state: RootState) => state.user;

export const selectUsers = (state: RootState) => state.user.users;

export const selectSelectedUser = (state: RootState) => state.user.selectedUser;

export const selectUserLoading = (state: RootState) => state.user.loading;

export const selectUserError = (state: RootState) => state.user.error;

export const selectUserPagination = (state: RootState) => state.user.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectUserById = createSelector(
  [selectUsers, (_state: RootState, id: number) => id],
  (users, id) => users.find((u) => u.id === id)
);

export const selectUserByName = createSelector(
  [selectUsers, (_state: RootState, name: string) => name],
  (users, name) => users.find((u) => u.name === name)
);

export const selectUserByUsername = createSelector(
  [selectUsers, (_state: RootState, username: string) => username],
  (users, username) => users.find((u) => u.username === username)
);

export const selectUserByEmail = createSelector(
  [selectUsers, (_state: RootState, email: string) => email],
  (users, email) => users.find((u) => u.email === email)
);

export const selectUsersByRole = createSelector(
  [selectUsers, (_state: RootState, roleName: string) => roleName],
  (users, roleName) => users.filter((u) => u.role_name === roleName)
);

export const selectUsersByType = createSelector(
  [selectUsers, (_state: RootState, userType: string) => userType],
  (users, userType) => users.filter((u) => u.user_type === userType)
);

export const selectActiveUsers = createSelector([selectUsers], (users) =>
  users.filter((u) => u.active === 1)
);

export const selectInactiveUsers = createSelector([selectUsers], (users) =>
  users.filter((u) => u.active === 0)
);

export const selectEnabledUsers = createSelector([selectUsers], (users) =>
  users.filter((u) => u.enabled === 1)
);

export const selectDisabledUsers = createSelector([selectUsers], (users) =>
  users.filter((u) => u.enabled === 0)
);

export const selectSystemUsers = createSelector([selectUsers], (users) =>
  users.filter((u) => u.user_type === 'system')
);

export const selectIntegrationUsers = createSelector([selectUsers], (users) =>
  users.filter((u) => u.user_type === 'integration')
);

export const selectUsersWithApiKey = createSelector([selectUsers], (users) =>
  users.filter((u) => u.api_key && u.api_key.trim() !== '')
);

export const selectUsersWithImage = createSelector([selectUsers], (users) =>
  users.filter((u) => u.user_image && u.user_image.trim() !== '')
);

export const selectUserCount = createSelector([selectUsers], (users) => users.length);

export const selectActiveUserCount = createSelector(
  [selectActiveUsers],
  (activeUsers) => activeUsers.length
);

export const selectInactiveUserCount = createSelector(
  [selectInactiveUsers],
  (inactiveUsers) => inactiveUsers.length
);

export const selectUniqueRoles = createSelector([selectUsers], (users) => {
  const roles = users.map((u) => ({
    ref: u.role_ref,
    name: u.role_name,
  }));
  const uniqueMap = new Map(roles.map((r) => [r.name, r]));
  return Array.from(uniqueMap.values()).sort((a, b) => a.name.localeCompare(b.name));
});

export const selectUniqueUserTypes = createSelector([selectUsers], (users) => {
  const types = users.map((u) => u.user_type);
  return [...new Set(types)].filter(Boolean).sort();
});

export const selectUsersByCreatedDateRange = createSelector(
  [
    selectUsers,
    (_state: RootState, fromDate: string) => fromDate,
    (_state: RootState, _fromDate: string, toDate: string) => toDate,
  ],
  (users, fromDate, toDate) => {
    const from = new Date(fromDate);
    const to = new Date(toDate);
    return users.filter((u) => {
      if (!u.created_at) return false;
      const createdDate = new Date(u.created_at);
      return createdDate >= from && createdDate <= to;
    });
  }
);

export const selectUsersGroupedByRole = createSelector([selectUsers], (users) => {
  return users.reduce(
    (acc, user) => {
      const roleName = user.role_name;
      if (!acc[roleName]) {
        acc[roleName] = [];
      }
      acc[roleName].push(user);
      return acc;
    },
    {} as Record<string, typeof users>
  );
});

export const selectUsersGroupedByType = createSelector([selectUsers], (users) => {
  return users.reduce(
    (acc, user) => {
      const userType = user.user_type;
      if (!acc[userType]) {
        acc[userType] = [];
      }
      acc[userType].push(user);
      return acc;
    },
    {} as Record<string, typeof users>
  );
});

export const selectRecentlyActiveUsers = createSelector([selectUsers], (users) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  return users
    .filter((u) => {
      if (!u.last_active) return false;
      const lastActive = new Date(u.last_active);
      return lastActive >= thirtyDaysAgo;
    })
    .sort((a, b) => {
      const dateA = new Date(a.last_active || 0);
      const dateB = new Date(b.last_active || 0);
      return dateB.getTime() - dateA.getTime();
    });
});

export const selectUsersWithMiddleName = createSelector([selectUsers], (users) =>
  users.filter((u) => u.middle_name && u.middle_name.trim() !== '')
);

export const selectUserStatistics = createSelector([selectUsers], (users) => {
  return {
    total: users.length,
    active: users.filter((u) => u.active === 1).length,
    inactive: users.filter((u) => u.active === 0).length,
    enabled: users.filter((u) => u.enabled === 1).length,
    disabled: users.filter((u) => u.enabled === 0).length,
    system: users.filter((u) => u.user_type === 'system').length,
    integration: users.filter((u) => u.user_type === 'integration').length,
    withApiKey: users.filter((u) => u.api_key && u.api_key.trim() !== '').length,
    withImage: users.filter((u) => u.user_image && u.user_image.trim() !== '').length,
  };
});
// store/selectors/activityLogSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectActivityLogState = (state: RootState) => state.activityLog;

export const selectActivityLogs = (state: RootState) => state.activityLog.activityLogs;

export const selectSelectedActivityLog = (state: RootState) =>
  state.activityLog.selectedActivityLog;

export const selectActivityLogLoading = (state: RootState) => state.activityLog.loading;

export const selectActivityLogError = (state: RootState) => state.activityLog.error;

export const selectActivityLogPagination = (state: RootState) =>
  state.activityLog.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectActivityLogById = createSelector(
  [selectActivityLogs, (_state: RootState, id: number) => id],
  (logs, id) => logs.find((log) => log.id === id)
);

export const selectActivityLogsByUser = createSelector(
  [selectActivityLogs, (_state: RootState, userId: string) => userId],
  (logs, userId) => logs.filter((log) => log.user_id === userId)
);

export const selectActivityLogsByUserName = createSelector(
  [selectActivityLogs, (_state: RootState, userName: string) => userName],
  (logs, userName) => logs.filter((log) => log.user_name === userName)
);

export const selectActivityLogsByModule = createSelector(
  [selectActivityLogs, (_state: RootState, module: string) => module],
  (logs, module) => logs.filter((log) => log.module === module)
);

export const selectActivityLogsByAction = createSelector(
  [selectActivityLogs, (_state: RootState, action: string) => action],
  (logs, action) => logs.filter((log) => log.action === action)
);

export const selectActivityLogsByStatus = createSelector(
  [selectActivityLogs, (_state: RootState, status: string) => status],
  (logs, status) => logs.filter((log) => log.status === status)
);

export const selectSuccessLogs = createSelector([selectActivityLogs], (logs) =>
  logs.filter((log) => log.status === 'SUCCESS')
);

export const selectFailedLogs = createSelector([selectActivityLogs], (logs) =>
  logs.filter((log) => log.status === 'FAILED' || log.status === 'ERROR')
);

export const selectActivityLogsByMethod = createSelector(
  [selectActivityLogs, (_state: RootState, method: string) => method],
  (logs, method) => logs.filter((log) => log.request_method === method)
);

export const selectActivityLogsByIpAddress = createSelector(
  [selectActivityLogs, (_state: RootState, ipAddress: string) => ipAddress],
  (logs, ipAddress) => logs.filter((log) => log.ip_address === ipAddress)
);

export const selectActivityLogsByDateRange = createSelector(
  [
    selectActivityLogs,
    (_state: RootState, fromDate: string) => fromDate,
    (_state: RootState, _fromDate: string, toDate: string) => toDate,
  ],
  (logs, fromDate, toDate) => {
    const from = new Date(fromDate);
    const to = new Date(toDate);
    return logs.filter((log) => {
      const logDate = new Date(log.created_at);
      return logDate >= from && logDate <= to;
    });
  }
);

export const selectActivityLogsByRole = createSelector(
  [selectActivityLogs, (_state: RootState, role: string) => role],
  (logs, role) => logs.filter((log) => log.user_role === role)
);

export const selectLoginLogs = createSelector([selectActivityLogs], (logs) =>
  logs.filter((log) => log.action === 'LOGIN')
);

export const selectLogoutLogs = createSelector([selectActivityLogs], (logs) =>
  logs.filter((log) => log.action === 'LOGOUT')
);

export const selectCreateLogs = createSelector([selectActivityLogs], (logs) =>
  logs.filter((log) => log.action === 'CREATE')
);

export const selectUpdateLogs = createSelector([selectActivityLogs], (logs) =>
  logs.filter((log) => log.action === 'UPDATE')
);

export const selectDeleteLogs = createSelector([selectActivityLogs], (logs) =>
  logs.filter((log) => log.action === 'DELETE')
);

export const selectReadLogs = createSelector([selectActivityLogs], (logs) =>
  logs.filter((log) => log.action === 'READ')
);

export const selectActivityLogCount = createSelector(
  [selectActivityLogs],
  (logs) => logs.length
);

export const selectUniqueUsers = createSelector([selectActivityLogs], (logs) => {
  const users = logs
    .filter((log) => log.user_id)
    .map((log) => ({
      id: log.user_id!,
      name: log.user_name,
      role: log.user_role,
    }));
  const uniqueMap = new Map(users.map((u) => [u.id, u]));
  return Array.from(uniqueMap.values());
});

export const selectUniqueModules = createSelector([selectActivityLogs], (logs) => {
  const modules = logs.map((log) => log.module);
  return [...new Set(modules)].filter(Boolean).sort();
});

export const selectUniqueActions = createSelector([selectActivityLogs], (logs) => {
  const actions = logs.map((log) => log.action);
  return [...new Set(actions)].filter(Boolean).sort();
});

export const selectUniqueIpAddresses = createSelector([selectActivityLogs], (logs) => {
  const ips = logs.map((log) => log.ip_address);
  return [...new Set(ips)].filter(Boolean).sort();
});

export const selectActivityLogsGroupedByUser = createSelector(
  [selectActivityLogs],
  (logs) => {
    return logs.reduce(
      (acc, log) => {
        const userId = log.user_id || 'anonymous';
        if (!acc[userId]) {
          acc[userId] = [];
        }
        acc[userId].push(log);
        return acc;
      },
      {} as Record<string, typeof logs>
    );
  }
);

export const selectActivityLogsGroupedByModule = createSelector(
  [selectActivityLogs],
  (logs) => {
    return logs.reduce(
      (acc, log) => {
        const module = log.module;
        if (!acc[module]) {
          acc[module] = [];
        }
        acc[module].push(log);
        return acc;
      },
      {} as Record<string, typeof logs>
    );
  }
);

export const selectActivityLogsGroupedByAction = createSelector(
  [selectActivityLogs],
  (logs) => {
    return logs.reduce(
      (acc, log) => {
        const action = log.action;
        if (!acc[action]) {
          acc[action] = [];
        }
        acc[action].push(log);
        return acc;
      },
      {} as Record<string, typeof logs>
    );
  }
);

export const selectActivityLogsGroupedByStatus = createSelector(
  [selectActivityLogs],
  (logs) => {
    return logs.reduce(
      (acc, log) => {
        const status = log.status;
        if (!acc[status]) {
          acc[status] = [];
        }
        acc[status].push(log);
        return acc;
      },
      {} as Record<string, typeof logs>
    );
  }
);

export const selectUserActivityCount = createSelector([selectActivityLogs], (logs) => {
  const userCount: Record<string, { user: string; name?: string; count: number }> = {};

  logs.forEach((log) => {
    const userId = log.user_id || 'anonymous';
    if (!userCount[userId]) {
      userCount[userId] = {
        user: userId,
        name: log.user_name,
        count: 0,
      };
    }
    userCount[userId].count += 1;
  });

  return Object.values(userCount).sort((a, b) => b.count - a.count);
});

export const selectModuleActivityCount = createSelector([selectActivityLogs], (logs) => {
  const moduleCount: Record<string, { module: string; count: number }> = {};

  logs.forEach((log) => {
    const module = log.module;
    if (!moduleCount[module]) {
      moduleCount[module] = {
        module,
        count: 0,
      };
    }
    moduleCount[module].count += 1;
  });

  return Object.values(moduleCount).sort((a, b) => b.count - a.count);
});

export const selectActionActivityCount = createSelector([selectActivityLogs], (logs) => {
  const actionCount: Record<string, { action: string; count: number }> = {};

  logs.forEach((log) => {
    const action = log.action;
    if (!actionCount[action]) {
      actionCount[action] = {
        action,
        count: 0,
      };
    }
    actionCount[action].count += 1;
  });

  return Object.values(actionCount).sort((a, b) => b.count - a.count);
});

export const selectActivityLogStatistics = createSelector(
  [selectActivityLogs],
  (logs) => {
    return {
      total: logs.length,
      success: logs.filter((l) => l.status === 'SUCCESS').length,
      failed: logs.filter((l) => l.status === 'FAILED' || l.status === 'ERROR').length,
      uniqueUsers: new Set(logs.map((l) => l.user_id).filter(Boolean)).size,
      uniqueModules: new Set(logs.map((l) => l.module)).size,
      uniqueActions: new Set(logs.map((l) => l.action)).size,
      login: logs.filter((l) => l.action === 'LOGIN').length,
      create: logs.filter((l) => l.action === 'CREATE').length,
      update: logs.filter((l) => l.action === 'UPDATE').length,
      delete: logs.filter((l) => l.action === 'DELETE').length,
      read: logs.filter((l) => l.action === 'READ').length,
    };
  }
);

export const selectRecentActivityLogs = createSelector([selectActivityLogs], (logs) => {
  return logs
    .slice()
    .sort((a, b) => {
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);
      return dateB.getTime() - dateA.getTime();
    })
    .slice(0, 10);
});

export const selectTodayActivityLogs = createSelector([selectActivityLogs], (logs) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return logs.filter((log) => {
    const logDate = new Date(log.created_at);
    logDate.setHours(0, 0, 0, 0);
    return logDate.getTime() === today.getTime();
  });
});
// store/selectors/integrationLogSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectIntegrationLogState = (state: RootState) => state.integrationLog;

export const selectIntegrationLogs = (state: RootState) =>
  state.integrationLog.integrationLogs;

export const selectSelectedIntegrationLog = (state: RootState) =>
  state.integrationLog.selectedIntegrationLog;

export const selectIntegrationLogLoading = (state: RootState) =>
  state.integrationLog.loading;

export const selectIntegrationLogError = (state: RootState) => state.integrationLog.error;

export const selectIntegrationLogPagination = (state: RootState) =>
  state.integrationLog.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectIntegrationLogById = createSelector(
  [selectIntegrationLogs, (_state: RootState, id: number) => id],
  (logs, id) => logs.find((log) => log.id === id)
);

export const selectIntegrationLogsBySource = createSelector(
  [selectIntegrationLogs, (_state: RootState, source: string) => source],
  (logs, source) => logs.filter((log) => log.source === source)
);

export const selectPrincipalIntegrationLogs = createSelector(
  [selectIntegrationLogs],
  (logs) => logs.filter((log) => log.source === 'principal_integration')
);

export const selectERPSyncLogs = createSelector([selectIntegrationLogs], (logs) =>
  logs.filter((log) => log.source === 'erp_sync')
);

export const selectPaymentGatewayLogs = createSelector([selectIntegrationLogs], (logs) =>
  logs.filter((log) => log.source === 'payment_gateway')
);

export const selectIntegrationLogsByMethod = createSelector(
  [selectIntegrationLogs, (_state: RootState, method: string) => method],
  (logs, method) => logs.filter((log) => log.request_method === method)
);

export const selectPOSTLogs = createSelector([selectIntegrationLogs], (logs) =>
  logs.filter((log) => log.request_method === 'POST')
);

export const selectGETLogs = createSelector([selectIntegrationLogs], (logs) =>
  logs.filter((log) => log.request_method === 'GET')
);

export const selectIntegrationLogsByStatus = createSelector(
  [selectIntegrationLogs, (_state: RootState, status: number) => status],
  (logs, status) => logs.filter((log) => log.response_status === status)
);

export const selectSuccessfulLogs = createSelector([selectIntegrationLogs], (logs) =>
  logs.filter((log) => log.response_status && log.response_status >= 200 && log.response_status < 300)
);

export const selectFailedLogs = createSelector([selectIntegrationLogs], (logs) =>
  logs.filter((log) => log.response_status && log.response_status >= 400)
);

export const selectErrorLogs = createSelector([selectIntegrationLogs], (logs) =>
  logs.filter((log) => log.error_message)
);

export const selectIntegrationLogsByTransaction = createSelector(
  [selectIntegrationLogs, (_state: RootState, transactionNumber: string) => transactionNumber],
  (logs, transactionNumber) =>
    logs.filter((log) => log.transaction_number === transactionNumber)
);

export const selectIntegrationLogsByDocumentType = createSelector(
  [selectIntegrationLogs, (_state: RootState, docType: string) => docType],
  (logs, docType) => logs.filter((log) => log.document_type === docType)
);

export const selectQuotationLogs = createSelector([selectIntegrationLogs], (logs) =>
  logs.filter((log) => log.document_type === 'Quotation')
);

export const selectSalesOrderLogs = createSelector([selectIntegrationLogs], (logs) =>
  logs.filter((log) => log.document_type === 'Sales Order')
);

export const selectReturnRequestLogs = createSelector([selectIntegrationLogs], (logs) =>
  logs.filter((log) => log.document_type === 'Return Request')
);

export const selectIntegrationLogsByUser = createSelector(
  [selectIntegrationLogs, (_state: RootState, userId: string) => userId],
  (logs, userId) => logs.filter((log) => log.user_id === userId)
);

export const selectIntegrationLogsByIP = createSelector(
  [selectIntegrationLogs, (_state: RootState, ipAddress: string) => ipAddress],
  (logs, ipAddress) => logs.filter((log) => log.ip_address === ipAddress)
);

export const selectIntegrationLogsByDateRange = createSelector(
  [
    selectIntegrationLogs,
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

export const selectLogsWithRetries = createSelector([selectIntegrationLogs], (logs) =>
  logs.filter((log) => log.retry_count && log.retry_count > 0)
);

export const selectSlowLogs = createSelector([selectIntegrationLogs], (logs) =>
  logs.filter((log) => log.duration_ms && log.duration_ms > 1000) // > 1 second
);

export const selectIntegrationLogCount = createSelector(
  [selectIntegrationLogs],
  (logs) => logs.length
);

export const selectUniqueSources = createSelector([selectIntegrationLogs], (logs) => {
  const sources = logs.map((log) => log.source);
  return [...new Set(sources)].filter(Boolean).sort();
});

export const selectUniqueTransactionNumbers = createSelector(
  [selectIntegrationLogs],
  (logs) => {
    const transactions = logs.map((log) => log.transaction_number);
    return [...new Set(transactions)].filter(Boolean).sort();
  }
);

export const selectUniqueDocumentTypes = createSelector(
  [selectIntegrationLogs],
  (logs) => {
    const types = logs.map((log) => log.document_type).filter(Boolean);
    return [...new Set(types)].sort();
  }
);

export const selectUniqueMethods = createSelector([selectIntegrationLogs], (logs) => {
  const methods = logs.map((log) => log.request_method);
  return [...new Set(methods)].filter(Boolean).sort();
});

export const selectUniqueUsers = createSelector([selectIntegrationLogs], (logs) => {
  const users = logs.map((log) => log.user_id).filter(Boolean);
  return [...new Set(users)].sort();
});

export const selectIntegrationLogsGroupedBySource = createSelector(
  [selectIntegrationLogs],
  (logs) => {
    return logs.reduce(
      (acc, log) => {
        const source = log.source;
        if (!acc[source]) {
          acc[source] = [];
        }
        acc[source].push(log);
        return acc;
      },
      {} as Record<string, typeof logs>
    );
  }
);

export const selectIntegrationLogsGroupedByStatus = createSelector(
  [selectIntegrationLogs],
  (logs) => {
    return logs.reduce(
      (acc, log) => {
        const status = log.response_status?.toString() || 'unknown';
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

export const selectIntegrationLogsGroupedByDocumentType = createSelector(
  [selectIntegrationLogs],
  (logs) => {
    return logs.reduce(
      (acc, log) => {
        const docType = log.document_type || 'unknown';
        if (!acc[docType]) {
          acc[docType] = [];
        }
        acc[docType].push(log);
        return acc;
      },
      {} as Record<string, typeof logs>
    );
  }
);

export const selectSourceCount = createSelector([selectIntegrationLogs], (logs) => {
  const sourceCount: Record<string, { source: string; count: number }> = {};

  logs.forEach((log) => {
    const source = log.source;
    if (!sourceCount[source]) {
      sourceCount[source] = {
        source,
        count: 0,
      };
    }
    sourceCount[source].count += 1;
  });

  return Object.values(sourceCount).sort((a, b) => b.count - a.count);
});

export const selectMethodCount = createSelector([selectIntegrationLogs], (logs) => {
  const methodCount: Record<string, { method: string; count: number }> = {};

  logs.forEach((log) => {
    const method = log.request_method;
    if (!methodCount[method]) {
      methodCount[method] = {
        method,
        count: 0,
      };
    }
    methodCount[method].count += 1;
  });

  return Object.values(methodCount).sort((a, b) => b.count - a.count);
});

export const selectStatusCount = createSelector([selectIntegrationLogs], (logs) => {
  const statusCount: Record<string, { status: string; count: number }> = {};

  logs.forEach((log) => {
    const status = log.response_status?.toString() || 'unknown';
    if (!statusCount[status]) {
      statusCount[status] = {
        status,
        count: 0,
      };
    }
    statusCount[status].count += 1;
  });

  return Object.values(statusCount).sort((a, b) => b.count - a.count);
});

export const selectIntegrationLogStatistics = createSelector(
  [selectIntegrationLogs],
  (logs) => {
    const successful = logs.filter(
      (l) => l.response_status && l.response_status >= 200 && l.response_status < 300
    );
    const failed = logs.filter(
      (l) => l.response_status && l.response_status >= 400
    );
    const withErrors = logs.filter((l) => l.error_message);
    const withRetries = logs.filter((l) => l.retry_count && l.retry_count > 0);

    const durations = logs
      .filter((l) => l.duration_ms)
      .map((l) => l.duration_ms!);
    const avgDuration =
      durations.length > 0
        ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
        : 0;

    return {
      total: logs.length,
      successful: successful.length,
      failed: failed.length,
      withErrors: withErrors.length,
      withRetries: withRetries.length,
      uniqueSources: new Set(logs.map((l) => l.source)).size,
      uniqueTransactions: new Set(logs.map((l) => l.transaction_number)).size,
      uniqueDocumentTypes: new Set(logs.map((l) => l.document_type).filter(Boolean)).size,
      avgDuration,
      principalIntegration: logs.filter((l) => l.source === 'principal_integration')
        .length,
      erpSync: logs.filter((l) => l.source === 'erp_sync').length,
      paymentGateway: logs.filter((l) => l.source === 'payment_gateway').length,
    };
  }
);

export const selectRecentIntegrationLogs = createSelector(
  [selectIntegrationLogs],
  (logs) => {
    return logs
      .slice()
      .sort((a, b) => {
        const dateA = new Date(a.created_at);
        const dateB = new Date(b.created_at);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 10);
  }
);

export const selectTodayIntegrationLogs = createSelector(
  [selectIntegrationLogs],
  (logs) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return logs.filter((log) => {
      const logDate = new Date(log.created_at);
      logDate.setHours(0, 0, 0, 0);
      return logDate.getTime() === today.getTime();
    });
  }
);

export const selectAverageDuration = createSelector([selectIntegrationLogs], (logs) => {
  const logsWithDuration = logs.filter((l) => l.duration_ms);
  if (logsWithDuration.length === 0) return 0;

  const total = logsWithDuration.reduce((sum, l) => sum + (l.duration_ms || 0), 0);
  return Math.round(total / logsWithDuration.length);
});

export const selectSuccessRate = createSelector([selectIntegrationLogs], (logs) => {
  if (logs.length === 0) return 0;

  const successful = logs.filter(
    (l) => l.response_status && l.response_status >= 200 && l.response_status < 300
  ).length;

  return Math.round((successful / logs.length) * 100);
});
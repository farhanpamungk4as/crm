// store/selectors/dataImportSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectDataImportState = (state: RootState) => state.dataImport;

export const selectDataImports = (state: RootState) => state.dataImport.dataImports;

export const selectSelectedDataImport = (state: RootState) =>
  state.dataImport.selectedDataImport;

export const selectDataImportLoading = (state: RootState) => state.dataImport.loading;

export const selectDataImportError = (state: RootState) => state.dataImport.error;

export const selectDataImportPagination = (state: RootState) =>
  state.dataImport.pagination;

export const selectUploadProgress = (state: RootState) => state.dataImport.uploadProgress;

export const selectJobStatus = (state: RootState) => state.dataImport.jobStatus;

export const selectDownloadingTemplate = (state: RootState) => 
  state.dataImport.downloadingTemplate;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectDataImportById = createSelector(
  [selectDataImports, (_state: RootState, id: number) => id],
  (imports, id) => imports.find((imp) => imp.id === id)
);

export const selectDataImportsByType = createSelector(
  [selectDataImports, (_state: RootState, type: string) => type],
  (imports, type) => imports.filter((imp) => imp.import_type === type)
);

export const selectQuotationImports = createSelector([selectDataImports], (imports) =>
  imports.filter((imp) => imp.import_type === 'quotation')
);

export const selectECashImports = createSelector([selectDataImports], (imports) =>
  imports.filter((imp) => imp.import_type === 'e-cash')
);

export const selectPJPImports = createSelector([selectDataImports], (imports) =>
  imports.filter((imp) => imp.import_type === 'pjp')
);

export const selectDataImportsByStatus = createSelector(
  [selectDataImports, (_state: RootState, status: string) => status],
  (imports, status) => imports.filter((imp) => imp.status === status)
);

export const selectPendingImports = createSelector([selectDataImports], (imports) =>
  imports.filter((imp) => imp.status === 'pending')
);

export const selectProcessingImports = createSelector([selectDataImports], (imports) =>
  imports.filter((imp) => imp.status === 'processing')
);

export const selectCompletedImports = createSelector([selectDataImports], (imports) =>
  imports.filter((imp) => imp.status === 'completed')
);

export const selectFailedImports = createSelector([selectDataImports], (imports) =>
  imports.filter((imp) => imp.status === 'failed')
);

export const selectDataImportsByCreator = createSelector(
  [selectDataImports, (_state: RootState, creator: string) => creator],
  (imports, creator) => imports.filter((imp) => imp.created_by === creator)
);

export const selectDataImportsByDateRange = createSelector(
  [
    selectDataImports,
    (_state: RootState, fromDate: string) => fromDate,
    (_state: RootState, _fromDate: string, toDate: string) => toDate,
  ],
  (imports, fromDate, toDate) => {
    const from = new Date(fromDate);
    const to = new Date(toDate);
    return imports.filter((imp) => {
      const createdDate = new Date(imp.created_at);
      return createdDate >= from && createdDate <= to;
    });
  }
);

export const selectImportsWithErrors = createSelector([selectDataImports], (imports) =>
  imports.filter((imp) => imp.failed_rows > 0)
);

export const selectImportsWithoutErrors = createSelector([selectDataImports], (imports) =>
  imports.filter((imp) => imp.failed_rows === 0 && imp.status === 'completed')
);

export const selectDataImportCount = createSelector(
  [selectDataImports],
  (imports) => imports.length
);

export const selectUniqueImportTypes = createSelector([selectDataImports], (imports) => {
  const types = imports.map((imp) => imp.import_type);
  return [...new Set(types)].filter(Boolean).sort();
});

export const selectUniqueCreators = createSelector([selectDataImports], (imports) => {
  const creators = imports.map((imp) => imp.created_by);
  return [...new Set(creators)].filter(Boolean).sort();
});

export const selectDataImportsGroupedByType = createSelector(
  [selectDataImports],
  (imports) => {
    return imports.reduce(
      (acc, imp) => {
        const type = imp.import_type;
        if (!acc[type]) {
          acc[type] = [];
        }
        acc[type].push(imp);
        return acc;
      },
      {} as Record<string, typeof imports>
    );
  }
);

export const selectDataImportsGroupedByStatus = createSelector(
  [selectDataImports],
  (imports) => {
    return imports.reduce(
      (acc, imp) => {
        const status = imp.status;
        if (!acc[status]) {
          acc[status] = [];
        }
        acc[status].push(imp);
        return acc;
      },
      {} as Record<string, typeof imports>
    );
  }
);

export const selectDataImportsGroupedByCreator = createSelector(
  [selectDataImports],
  (imports) => {
    return imports.reduce(
      (acc, imp) => {
        const creator = imp.created_by;
        if (!acc[creator]) {
          acc[creator] = [];
        }
        acc[creator].push(imp);
        return acc;
      },
      {} as Record<string, typeof imports>
    );
  }
);

export const selectImportTypeCount = createSelector([selectDataImports], (imports) => {
  const typeCount: Record<string, { type: string; count: number }> = {};

  imports.forEach((imp) => {
    const type = imp.import_type;
    if (!typeCount[type]) {
      typeCount[type] = {
        type,
        count: 0,
      };
    }
    typeCount[type].count += 1;
  });

  return Object.values(typeCount).sort((a, b) => b.count - a.count);
});

export const selectImportStatusCount = createSelector([selectDataImports], (imports) => {
  const statusCount: Record<string, { status: string; count: number }> = {};

  imports.forEach((imp) => {
    const status = imp.status;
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

export const selectDataImportStatistics = createSelector(
  [selectDataImports],
  (imports) => {
    const stats = {
      total: imports.length,
      pending: 0,
      processing: 0,
      completed: 0,
      failed: 0,
      totalRows: 0,
      processedRows: 0,
      failedRows: 0,
      skippedRows: 0,
      quotations: 0,
      eCash: 0,
      pjp: 0,
    };

    imports.forEach((imp) => {
      // Status counts
      if (imp.status === 'pending') stats.pending++;
      if (imp.status === 'processing') stats.processing++;
      if (imp.status === 'completed') stats.completed++;
      if (imp.status === 'failed') stats.failed++;

      // Row counts
      stats.totalRows += imp.total_rows;
      stats.processedRows += imp.processed_rows;
      stats.failedRows += imp.failed_rows;
      stats.skippedRows += imp.skipped_rows;

      // Type counts
      if (imp.import_type === 'quotation') stats.quotations++;
      if (imp.import_type === 'e-cash') stats.eCash++;
      if (imp.import_type === 'pjp') stats.pjp++;
    });

    return stats;
  }
);

export const selectRecentDataImports = createSelector([selectDataImports], (imports) => {
  return imports
    .slice()
    .sort((a, b) => {
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);
      return dateB.getTime() - dateA.getTime();
    })
    .slice(0, 10);
});

export const selectActiveImports = createSelector([selectDataImports], (imports) => {
  return imports.filter(
    (imp) => imp.status === 'pending' || imp.status === 'processing'
  );
});

export const selectTodayImports = createSelector([selectDataImports], (imports) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return imports.filter((imp) => {
    const impDate = new Date(imp.created_at);
    impDate.setHours(0, 0, 0, 0);
    return impDate.getTime() === today.getTime();
  });
});

export const selectJobStatusById = createSelector(
  [selectJobStatus, (_state: RootState, jobId: string) => jobId],
  (jobStatus, jobId) => jobStatus[jobId]
);

export const selectAllJobStatuses = createSelector([selectJobStatus], (jobStatus) => {
  return Object.values(jobStatus);
});

export const selectActiveJobs = createSelector([selectJobStatus], (jobStatus) => {
  return Object.values(jobStatus).filter(
    (job) => job.status === 'processing' || job.status === 'pending'
  );
});

export const selectAverageImportProgress = createSelector(
  [selectDataImports],
  (imports) => {
    const activeImports = imports.filter(
      (imp) => imp.status === 'processing' || imp.status === 'pending'
    );
    if (activeImports.length === 0) return 0;

    const totalProgress = activeImports.reduce((sum, imp) => sum + imp.progress, 0);
    return Math.round(totalProgress / activeImports.length);
  }
);

export const selectImportSuccessRate = createSelector([selectDataImports], (imports) => {
  const completedImports = imports.filter((imp) => imp.status === 'completed');
  if (completedImports.length === 0) return 0;

  const successfulImports = completedImports.filter((imp) => imp.failed_rows === 0);
  return Math.round((successfulImports.length / completedImports.length) * 100);
});
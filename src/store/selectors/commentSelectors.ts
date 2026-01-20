// store/selectors/commentSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectCommentState = (state: RootState) => state.comment;

export const selectComments = (state: RootState) => state.comment.comments;

export const selectSelectedComment = (state: RootState) => state.comment.selectedComment;

export const selectCommentLoading = (state: RootState) => state.comment.loading;

export const selectCommentError = (state: RootState) => state.comment.error;

export const selectCommentPagination = (state: RootState) => state.comment.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectCommentById = createSelector(
  [selectComments, (_state: RootState, id: number) => id],
  (comments, id) => comments.find((c) => c.id === id)
);

export const selectCommentsByEntityType = createSelector(
  [selectComments, (_state: RootState, entityType: string) => entityType],
  (comments, entityType) => comments.filter((c) => c.entity_type === entityType)
);

export const selectCommentsByEntityRef = createSelector(
  [selectComments, (_state: RootState, entityRef: string) => entityRef],
  (comments, entityRef) => comments.filter((c) => c.entity_ref === entityRef)
);

export const selectCommentsByEntity = createSelector(
  [
    selectComments,
    (_state: RootState, entityType: string) => entityType,
    (_state: RootState, _entityType: string, entityRef: string) => entityRef,
  ],
  (comments, entityType, entityRef) =>
    comments.filter((c) => c.entity_type === entityType && c.entity_ref === entityRef)
);

export const selectCommentsByType = createSelector(
  [selectComments, (_state: RootState, commentType: string) => commentType],
  (comments, commentType) => comments.filter((c) => c.comment_type === commentType)
);

export const selectNoteComments = createSelector([selectComments], (comments) =>
  comments.filter((c) => c.comment_type === 'note')
);

export const selectInfoComments = createSelector([selectComments], (comments) =>
  comments.filter((c) => c.comment_type === 'info')
);

export const selectWarningComments = createSelector([selectComments], (comments) =>
  comments.filter((c) => c.comment_type === 'warning')
);

export const selectCommentsByEmail = createSelector(
  [selectComments, (_state: RootState, email: string) => email],
  (comments, email) => comments.filter((c) => c.comment_email === email)
);

export const selectCommentsByCreator = createSelector(
  [selectComments, (_state: RootState, creator: string) => creator],
  (comments, creator) => comments.filter((c) => c.created_by === creator)
);

export const selectCommentsByDateRange = createSelector(
  [
    selectComments,
    (_state: RootState, fromDate: string) => fromDate,
    (_state: RootState, _fromDate: string, toDate: string) => toDate,
  ],
  (comments, fromDate, toDate) => {
    const from = new Date(fromDate);
    const to = new Date(toDate);
    return comments.filter((c) => {
      const createdDate = new Date(c.created_at);
      return createdDate >= from && createdDate <= to;
    });
  }
);

export const selectQuotationComments = createSelector([selectComments], (comments) =>
  comments.filter((c) => c.entity_type === 'Quotation')
);

export const selectSalesOrderComments = createSelector([selectComments], (comments) =>
  comments.filter((c) => c.entity_type === 'Sales Order')
);

export const selectCustomerComments = createSelector([selectComments], (comments) =>
  comments.filter((c) => c.entity_type === 'Customer')
);

export const selectInvoiceComments = createSelector([selectComments], (comments) =>
  comments.filter((c) => c.entity_type === 'Invoice')
);

export const selectPJPCallComments = createSelector([selectComments], (comments) =>
  comments.filter((c) => c.entity_type === 'PJP Call')
);

export const selectCommentCount = createSelector(
  [selectComments],
  (comments) => comments.length
);

export const selectUniqueEntityTypes = createSelector([selectComments], (comments) => {
  const types = comments.map((c) => c.entity_type);
  return [...new Set(types)].filter(Boolean).sort();
});

export const selectUniqueEntityRefs = createSelector([selectComments], (comments) => {
  const refs = comments.map((c) => c.entity_ref);
  return [...new Set(refs)].filter(Boolean).sort();
});

export const selectUniqueCommentTypes = createSelector([selectComments], (comments) => {
  const types = comments.map((c) => c.comment_type);
  return [...new Set(types)].filter(Boolean).sort();
});

export const selectUniqueCreators = createSelector([selectComments], (comments) => {
  const creators = comments.map((c) => c.created_by);
  return [...new Set(creators)].filter(Boolean).sort();
});

export const selectUniqueEmails = createSelector([selectComments], (comments) => {
  const emails = comments.map((c) => c.comment_email);
  return [...new Set(emails)].filter(Boolean).sort();
});

export const selectCommentsGroupedByEntity = createSelector(
  [selectComments],
  (comments) => {
    return comments.reduce(
      (acc, comment) => {
        const key = `${comment.entity_type}-${comment.entity_ref}`;
        if (!acc[key]) {
          acc[key] = [];
        }
        acc[key].push(comment);
        return acc;
      },
      {} as Record<string, typeof comments>
    );
  }
);

export const selectCommentsGroupedByEntityType = createSelector(
  [selectComments],
  (comments) => {
    return comments.reduce(
      (acc, comment) => {
        const type = comment.entity_type;
        if (!acc[type]) {
          acc[type] = [];
        }
        acc[type].push(comment);
        return acc;
      },
      {} as Record<string, typeof comments>
    );
  }
);

export const selectCommentsGroupedByType = createSelector([selectComments], (comments) => {
  return comments.reduce(
    (acc, comment) => {
      const type = comment.comment_type;
      if (!acc[type]) {
        acc[type] = [];
      }
      acc[type].push(comment);
      return acc;
    },
    {} as Record<string, typeof comments>
  );
});

export const selectCommentsGroupedByCreator = createSelector(
  [selectComments],
  (comments) => {
    return comments.reduce(
      (acc, comment) => {
        const creator = comment.created_by;
        if (!acc[creator]) {
          acc[creator] = [];
        }
        acc[creator].push(comment);
        return acc;
      },
      {} as Record<string, typeof comments>
    );
  }
);

export const selectEntityTypeCommentCount = createSelector(
  [selectComments],
  (comments) => {
    const typeCount: Record<string, { type: string; count: number }> = {};

    comments.forEach((comment) => {
      const type = comment.entity_type;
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

export const selectCommentTypeCount = createSelector([selectComments], (comments) => {
  const typeCount: Record<string, { type: string; count: number }> = {};

  comments.forEach((comment) => {
    const type = comment.comment_type;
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

export const selectCreatorCommentCount = createSelector([selectComments], (comments) => {
  const creatorCount: Record<string, { creator: string; count: number }> = {};

  comments.forEach((comment) => {
    const creator = comment.created_by;
    if (!creatorCount[creator]) {
      creatorCount[creator] = {
        creator,
        count: 0,
      };
    }
    creatorCount[creator].count += 1;
  });

  return Object.values(creatorCount).sort((a, b) => b.count - a.count);
});

export const selectCommentStatistics = createSelector([selectComments], (comments) => {
  return {
    total: comments.length,
    notes: comments.filter((c) => c.comment_type === 'note').length,
    info: comments.filter((c) => c.comment_type === 'info').length,
    warnings: comments.filter((c) => c.comment_type === 'warning').length,
    uniqueEntities: new Set(
      comments.map((c) => `${c.entity_type}-${c.entity_ref}`)
    ).size,
    uniqueEntityTypes: new Set(comments.map((c) => c.entity_type)).size,
    uniqueCreators: new Set(comments.map((c) => c.created_by)).size,
    quotations: comments.filter((c) => c.entity_type === 'Quotation').length,
    salesOrders: comments.filter((c) => c.entity_type === 'Sales Order').length,
    customers: comments.filter((c) => c.entity_type === 'Customer').length,
    invoices: comments.filter((c) => c.entity_type === 'Invoice').length,
  };
});

export const selectRecentComments = createSelector([selectComments], (comments) => {
  return comments
    .slice()
    .sort((a, b) => {
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);
      return dateB.getTime() - dateA.getTime();
    })
    .slice(0, 10);
});

export const selectTodayComments = createSelector([selectComments], (comments) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return comments.filter((c) => {
    const commentDate = new Date(c.created_at);
    commentDate.setHours(0, 0, 0, 0);
    return commentDate.getTime() === today.getTime();
  });
});

export const selectEntityCommentCount = createSelector(
  [selectComments, (_state: RootState, entityType: string, entityRef: string) => ({ entityType, entityRef })],
  (comments, { entityType, entityRef }) => {
    return comments.filter(
      (c) => c.entity_type === entityType && c.entity_ref === entityRef
    ).length;
  }
);
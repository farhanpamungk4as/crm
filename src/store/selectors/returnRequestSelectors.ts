// store/selectors/returnRequestSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectReturnRequestState = (state: RootState) => state.returnRequest;

export const selectReturnRequests = (state: RootState) =>
  state.returnRequest.returnRequests;

export const selectSelectedReturnRequest = (state: RootState) =>
  state.returnRequest.selectedReturnRequest;

export const selectReturnRequestLoading = (state: RootState) =>
  state.returnRequest.loading;

export const selectReturnRequestError = (state: RootState) => state.returnRequest.error;

export const selectReturnRequestPagination = (state: RootState) =>
  state.returnRequest.pagination;

export const selectCurrentReturnRequest = (state: RootState) =>
  state.returnRequest.selectedReturnRequest;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectReturnRequestById = createSelector(
  [selectReturnRequests, (_state: RootState, id: number) => id],
  (requests, id) => requests.find((req) => req.id === id)
);

export const selectReturnRequestByName = createSelector(
  [selectReturnRequests, (_state: RootState, name: string) => name],
  (requests, name) => requests.find((req) => req.name === name)
);

export const selectReturnRequestsByCustomer = createSelector(
  [selectReturnRequests, (_state: RootState, customer: string) => customer],
  (requests, customer) => requests.filter((req) => req.customer === customer)
);

export const selectReturnRequestsBySalesman = createSelector(
  [selectReturnRequests, (_state: RootState, salesman: string) => salesman],
  (requests, salesman) => requests.filter((req) => req.salesman === salesman)
);

export const selectReturnRequestsByBranch = createSelector(
  [selectReturnRequests, (_state: RootState, branch: string) => branch],
  (requests, branch) => requests.filter((req) => req.branch === branch)
);

export const selectReturnRequestsByDivision = createSelector(
  [selectReturnRequests, (_state: RootState, division: string) => division],
  (requests, division) => requests.filter((req) => req.division === division)
);

export const selectReturnRequestsByDocStatus = createSelector(
  [selectReturnRequests, (_state: RootState, docstatus: number) => docstatus],
  (requests, docstatus) => requests.filter((req) => req.docstatus_id === docstatus)
);

export const selectDraftReturnRequests = createSelector(
  [selectReturnRequests],
  (requests) => requests.filter((req) => req.docstatus_id === 0)
);

export const selectSubmittedReturnRequests = createSelector(
  [selectReturnRequests],
  (requests) => requests.filter((req) => req.docstatus_id === 1)
);

export const selectCancelledReturnRequests = createSelector(
  [selectReturnRequests],
  (requests) => requests.filter((req) => req.docstatus_id === 2)
);

export const selectReturnRequestsByApprovalLevel = createSelector(
  [selectReturnRequests, (_state: RootState, level: number) => level],
  (requests, level) => requests.filter((req) => req.approval_level === level)
);

export const selectPendingApprovalRequests = createSelector(
  [selectReturnRequests],
  (requests) =>
    requests.filter((req) => 
      (req.approval_level ?? 0) < (req.max_approval_level ?? 0) && 
      req.docstatus_id === 1
    )
);

export const selectFullyApprovedRequests = createSelector(
  [selectReturnRequests],
  (requests) =>
    requests.filter((req) => 
      (req.approval_level ?? 0) >= (req.max_approval_level ?? 0) && 
      req.docstatus_id === 1
    )
);

export const selectReturnRequestsByDateRange = createSelector(
  [
    selectReturnRequests,
    (_state: RootState, fromDate: string) => fromDate,
    (_state: RootState, _fromDate: string, toDate: string) => toDate,
  ],
  (requests, fromDate, toDate) => {
    const from = new Date(fromDate);
    const to = new Date(toDate);
    return requests.filter((req) => {
      const transDate = new Date(req.transaction_date);
      return transDate >= from && transDate <= to;
    });
  }
);

export const selectReturnRequestsWithItems = createSelector(
  [selectReturnRequests],
  (requests) => requests.filter((req) => req.items && req.items.length > 0)
);

export const selectReturnRequestsWithPromotions = createSelector(
  [selectReturnRequests],
  (requests) =>
    requests.filter((req) => req.promotions && req.promotions.length > 0)
);

export const selectReturnRequestsByItemCode = createSelector(
  [selectReturnRequests, (_state: RootState, itemCode: string) => itemCode],
  (requests, itemCode) =>
    requests.filter(
      (req) =>
        req.items &&
        req.items.some((item) => item.item_code === itemCode)
    )
);

export const selectReturnRequestCount = createSelector(
  [selectReturnRequests],
  (requests) => requests.length
);

export const selectUniqueCustomers = createSelector([selectReturnRequests], (requests) => {
  const customers = requests.map((req) => ({
    code: req.customer,
    name: req.customer_name ?? '',
  }));
  const uniqueMap = new Map(customers.map((c) => [c.code, c]));
  return Array.from(uniqueMap.values());
});

export const selectUniqueSalesmen = createSelector([selectReturnRequests], (requests) => {
  const salesmen = requests
    .filter((req) => req.salesman)
    .map((req) => ({
      code: req.salesman!,
      name: req.salesman_name ?? '',
    }));
  const uniqueMap = new Map(salesmen.map((s) => [s.code, s]));
  return Array.from(uniqueMap.values());
});

export const selectUniqueBranches = createSelector([selectReturnRequests], (requests) => {
  const branches = requests.map((req) => req.branch);
  return [...new Set(branches)].filter(Boolean).sort();
});

export const selectUniqueDivisions = createSelector([selectReturnRequests], (requests) => {
  const divisions = requests.map((req) => req.division);
  return [...new Set(divisions)].filter(Boolean).sort();
});

export const selectUniqueWarehouses = createSelector([selectReturnRequests], (requests) => {
  const warehouses = requests.map((req) => req.target_warehouse);
  return [...new Set(warehouses)].filter(Boolean).sort();
});

export const selectReturnRequestsGroupedByCustomer = createSelector(
  [selectReturnRequests],
  (requests) => {
    return requests.reduce(
      (acc, req) => {
        const customer = req.customer;
        if (!acc[customer]) {
          acc[customer] = [];
        }
        acc[customer].push(req);
        return acc;
      },
      {} as Record<string, typeof requests>
    );
  }
);

export const selectReturnRequestsGroupedBySalesman = createSelector(
  [selectReturnRequests],
  (requests) => {
    return requests.reduce(
      (acc, req) => {
        const salesman = req.salesman;
        if (salesman && !acc[salesman]) {
          acc[salesman] = [];
        }
        if (salesman) {
          acc[salesman].push(req);
        }
        return acc;
      },
      {} as Record<string, typeof requests>
    );
  }
);

export const selectReturnRequestsGroupedByBranch = createSelector(
  [selectReturnRequests],
  (requests) => {
    return requests.reduce(
      (acc, req) => {
        const branch = req.branch;
        if (!acc[branch]) {
          acc[branch] = [];
        }
        acc[branch].push(req);
        return acc;
      },
      {} as Record<string, typeof requests>
    );
  }
);

export const selectReturnRequestsGroupedByStatus = createSelector(
  [selectReturnRequests],
  (requests) => {
    return requests.reduce(
      (acc, req) => {
        const status = req.docstatus_id.toString();
        if (!acc[status]) {
          acc[status] = [];
        }
        acc[status].push(req);
        return acc;
      },
      {} as Record<string, typeof requests>
    );
  }
);

export const selectCustomerRequestCount = createSelector(
  [selectReturnRequests],
  (requests) => {
    const customerCount: Record<
      string,
      { customer: string; name: string; count: number }
    > = {};

    requests.forEach((req) => {
      const customer = req.customer;
      if (!customerCount[customer]) {
        customerCount[customer] = {
          customer,
          name: req.customer_name ?? '',
          count: 0,
        };
      }
      customerCount[customer].count += 1;
    });

    return Object.values(customerCount).sort((a, b) => b.count - a.count);
  }
);

export const selectSalesmanRequestCount = createSelector(
  [selectReturnRequests],
  (requests) => {
    const salesmanCount: Record<
      string,
      { salesman: string; name: string; count: number }
    > = {};

    requests.forEach((req) => {
      const salesman = req.salesman;
      if (salesman && !salesmanCount[salesman]) {
        salesmanCount[salesman] = {
          salesman,
          name: req.salesman_name ?? '',
          count: 0,
        };
      }
      if (salesman) {
        salesmanCount[salesman].count += 1;
      }
    });

    return Object.values(salesmanCount).sort((a, b) => b.count - a.count);
  }
);

export const selectBranchRequestCount = createSelector(
  [selectReturnRequests],
  (requests) => {
    const branchCount: Record<string, { branch: string; count: number }> = {};

    requests.forEach((req) => {
      const branch = req.branch;
      if (!branchCount[branch]) {
        branchCount[branch] = {
          branch,
          count: 0,
        };
      }
      branchCount[branch].count += 1;
    });

    return Object.values(branchCount).sort((a, b) => b.count - a.count);
  }
);

export const selectReturnRequestStatistics = createSelector(
  [selectReturnRequests],
  (requests) => {
    const totalQuantity = requests.reduce((sum, req) => sum + req.total_quantity, 0);
    const totalAmount = requests.reduce((sum, req) => sum + req.total_amount, 0);
    const totalTaxes = requests.reduce((sum, req) => sum + (req.total_taxes_and_charges ?? 0), 0);
    const grandTotal = requests.reduce((sum, req) => sum + req.grand_total, 0);

    const totalItems = requests.reduce(
      (sum, req) => sum + (req.items?.length ?? 0),
      0
    );

    return {
      total: requests.length,
      draft: requests.filter((r) => r.docstatus_id === 0).length,
      submitted: requests.filter((r) => r.docstatus_id === 1).length,
      cancelled: requests.filter((r) => r.docstatus_id === 2).length,
      pendingApproval: requests.filter(
        (r) => (r.approval_level ?? 0) < (r.max_approval_level ?? 0) && r.docstatus_id === 1
      ).length,
      fullyApproved: requests.filter(
        (r) => (r.approval_level ?? 0) >= (r.max_approval_level ?? 0) && r.docstatus_id === 1
      ).length,
      withItems: requests.filter((r) => r.items && r.items.length > 0).length,
      withPromotions: requests.filter(
        (r) => r.promotions && r.promotions.length > 0
      ).length,
      totalQuantity,
      totalAmount,
      totalTaxes,
      grandTotal,
      totalItems,
      uniqueCustomers: new Set(requests.map((r) => r.customer)).size,
      uniqueSalesmen: new Set(requests.filter((r) => r.salesman).map((r) => r.salesman)).size,
      uniqueBranches: new Set(requests.map((r) => r.branch)).size,
    };
  }
);

export const selectRecentReturnRequests = createSelector(
  [selectReturnRequests],
  (requests) => {
    return requests
      .filter((req) => req.created_at) // Filter out requests without created_at
      .slice()
      .sort((a, b) => {
        const dateA = new Date(a.created_at!);
        const dateB = new Date(b.created_at!);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 10);
  }
);

export const selectTodayReturnRequests = createSelector(
  [selectReturnRequests],
  (requests) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return requests.filter((req) => {
      const transDate = new Date(req.transaction_date);
      transDate.setHours(0, 0, 0, 0);
      return transDate.getTime() === today.getTime();
    });
  }
);

export const selectTotalReturnValue = createSelector([selectReturnRequests], (requests) => {
  return requests.reduce((sum, req) => sum + req.grand_total, 0);
});

export const selectTotalReturnQuantity = createSelector(
  [selectReturnRequests],
  (requests) => {
    return requests.reduce((sum, req) => sum + req.total_quantity, 0);
  }
);

export const selectAverageReturnValue = createSelector([selectReturnRequests], (requests) => {
  if (requests.length === 0) return 0;
  const total = requests.reduce((sum, req) => sum + req.grand_total, 0);
  return Math.round(total / requests.length);
});

export const selectRequestsNeedingApproval = createSelector(
  [selectReturnRequests, (_state: RootState, level: number) => level],
  (requests, level) =>
    requests.filter(
      (req) =>
        req.approval_level === level &&
        (req.approval_level ?? 0) < (req.max_approval_level ?? 0) &&
        req.docstatus_id === 1
    )
);
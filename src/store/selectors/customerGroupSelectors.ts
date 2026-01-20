// store/selectors/customerGroupSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectCustomerGroupState = (state: RootState) => state.customerGroup;

export const selectCustomerGroups = (state: RootState) =>
  state.customerGroup.customerGroups;

export const selectSelectedCustomerGroup = (state: RootState) =>
  state.customerGroup.selectedCustomerGroup;

export const selectCustomerGroupLoading = (state: RootState) =>
  state.customerGroup.loading;

export const selectCustomerGroupError = (state: RootState) => state.customerGroup.error;

export const selectCustomerGroupPagination = (state: RootState) =>
  state.customerGroup.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectCustomerGroupById = createSelector(
  [selectCustomerGroups, (_state: RootState, id: number) => id],
  (customerGroups, id) => customerGroups.find((cg) => cg.id === id)
);

export const selectCustomerGroupByName = createSelector(
  [selectCustomerGroups, (_state: RootState, name: string) => name],
  (customerGroups, name) => customerGroups.find((cg) => cg.name === name)
);

export const selectCustomerGroupsByParent = createSelector(
  [selectCustomerGroups, (_state: RootState, parent: string) => parent],
  (customerGroups, parent) =>
    customerGroups.filter((cg) => cg.parent_customer_group === parent)
);

export const selectRootCustomerGroups = createSelector(
  [selectCustomerGroups],
  (customerGroups) =>
    customerGroups.filter((cg) => cg.parent_customer_group === 'All Customer Groups')
);

export const selectChildCustomerGroups = createSelector(
  [selectCustomerGroups],
  (customerGroups) =>
    customerGroups.filter((cg) => cg.parent_customer_group !== 'All Customer Groups')
);

export const selectCustomerGroupCount = createSelector(
  [selectCustomerGroups],
  (customerGroups) => customerGroups.length
);

export const selectRootCustomerGroupCount = createSelector(
  [selectRootCustomerGroups],
  (rootGroups) => rootGroups.length
);

export const selectChildCustomerGroupCount = createSelector(
  [selectChildCustomerGroups],
  (childGroups) => childGroups.length
);

export const selectUniqueParentGroups = createSelector(
  [selectCustomerGroups],
  (customerGroups) => {
    const parents = customerGroups.map((cg) => cg.parent_customer_group);
    return [...new Set(parents)].filter(Boolean).sort();
  }
);

export const selectCustomerGroupsGroupedByParent = createSelector(
  [selectCustomerGroups],
  (customerGroups) => {
    return customerGroups.reduce(
      (acc, group) => {
        const parent = group.parent_customer_group;
        if (!acc[parent]) {
          acc[parent] = [];
        }
        acc[parent].push(group);
        return acc;
      },
      {} as Record<string, typeof customerGroups>
    );
  }
);

export const selectCustomerGroupHierarchy = createSelector(
  [selectCustomerGroups],
  (customerGroups) => {
    const groupMap = new Map(customerGroups.map((cg) => [cg.customer_group, cg]));
    const hierarchy: any[] = [];

    const buildTree = (parentName: string): any[] => {
      const children = customerGroups
        .filter((cg) => cg.parent_customer_group === parentName)
        .map((cg) => ({
          ...cg,
          children: buildTree(cg.customer_group),
        }));
      return children;
    };

    const roots = customerGroups.filter(
      (cg) => cg.parent_customer_group === 'All Customer Groups'
    );

    roots.forEach((root) => {
      hierarchy.push({
        ...root,
        children: buildTree(root.customer_group),
      });
    });

    return hierarchy;
  }
);

export const selectCustomerGroupDepth = createSelector(
  [selectCustomerGroups],
  (customerGroups) => {
    const depths: Record<string, number> = {};

    const calculateDepth = (groupName: string, visited = new Set<string>()): number => {
      if (groupName === 'All Customer Groups') return 0;
      if (depths[groupName] !== undefined) return depths[groupName];
      if (visited.has(groupName)) return 0; // Circular reference protection

      visited.add(groupName);

      const group = customerGroups.find((cg) => cg.customer_group === groupName);
      if (!group) return 0;

      const parentDepth = calculateDepth(group.parent_customer_group, visited);
      depths[groupName] = parentDepth + 1;
      return depths[groupName];
    };

    customerGroups.forEach((cg) => {
      calculateDepth(cg.customer_group);
    });

    return depths;
  }
);

export const selectMaxCustomerGroupDepth = createSelector(
  [selectCustomerGroupDepth],
  (depths) => {
    const depthValues = Object.values(depths);
    return depthValues.length > 0 ? Math.max(...depthValues) : 0;
  }
);

export const selectCustomerGroupsByDepth = createSelector(
  [selectCustomerGroups, selectCustomerGroupDepth, (_state: RootState, depth: number) => depth],
  (customerGroups, depths, targetDepth) => {
    return customerGroups.filter((cg) => depths[cg.customer_group] === targetDepth);
  }
);

export const selectCustomerGroupPath = createSelector(
  [
    selectCustomerGroups,
    (_state: RootState, groupName: string) => groupName,
  ],
  (customerGroups, groupName) => {
    const path: string[] = [];
    let currentName = groupName;

    while (currentName !== 'All Customer Groups') {
      path.unshift(currentName);
      const group = customerGroups.find((cg) => cg.customer_group === currentName);
      if (!group) break;
      currentName = group.parent_customer_group;
    }

    path.unshift('All Customer Groups');
    return path;
  }
);

export const selectCustomerGroupChildren = createSelector(
  [
    selectCustomerGroups,
    (_state: RootState, groupName: string) => groupName,
  ],
  (customerGroups, groupName) => {
    return customerGroups.filter((cg) => cg.parent_customer_group === groupName);
  }
);

export const selectCustomerGroupDescendants = createSelector(
  [
    selectCustomerGroups,
    (_state: RootState, groupName: string) => groupName,
  ],
  (customerGroups, groupName) => {
    const descendants: CustomerGroup[] = [];
    const queue: string[] = [groupName];
    const visited = new Set<string>();

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current)) continue;
      visited.add(current);

      const children = customerGroups.filter(
        (cg) => cg.parent_customer_group === current
      );
      children.forEach((child) => {
        descendants.push(child);
        queue.push(child.customer_group);
      });
    }

    return descendants;
  }
);

export const selectCustomerGroupStatistics = createSelector(
  [selectCustomerGroups],
  (customerGroups) => {
    const parents = new Set(customerGroups.map((cg) => cg.parent_customer_group));
    return {
      total: customerGroups.length,
      rootGroups: customerGroups.filter(
        (cg) => cg.parent_customer_group === 'All Customer Groups'
      ).length,
      childGroups: customerGroups.filter(
        (cg) => cg.parent_customer_group !== 'All Customer Groups'
      ).length,
      uniqueParents: parents.size,
    };
  }
);

export const selectRecentlyCreatedCustomerGroups = createSelector(
  [selectCustomerGroups],
  (customerGroups) => {
    return customerGroups
      .filter((cg) => cg.created_at)
      .sort((a, b) => {
        const dateA = new Date(a.created_at || 0);
        const dateB = new Date(b.created_at || 0);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 10);
  }
);

export const selectRecentlyUpdatedCustomerGroups = createSelector(
  [selectCustomerGroups],
  (customerGroups) => {
    return customerGroups
      .filter((cg) => cg.updated_at)
      .sort((a, b) => {
        const dateA = new Date(a.updated_at || 0);
        const dateB = new Date(b.updated_at || 0);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 10);
  }
);

type CustomerGroup = import('../../../src/types/customerGroup').CustomerGroup;
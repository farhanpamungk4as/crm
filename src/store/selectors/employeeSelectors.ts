// store/selectors/employeeSelectors.ts

import type { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

// =========================
// 🔹 Basic Selectors
// =========================
export const selectEmployeeState = (state: RootState) => state.employee;

export const selectEmployees = (state: RootState) => state.employee.employees;

export const selectSelectedEmployee = (state: RootState) => state.employee.selectedEmployee;

export const selectEmployeeLoading = (state: RootState) => state.employee.loading;

export const selectEmployeeError = (state: RootState) => state.employee.error;

export const selectEmployeePagination = (state: RootState) => state.employee.pagination;

// =========================
// 🔹 Memoized Selectors
// =========================

export const selectEmployeeById = createSelector(
  [selectEmployees, (_state: RootState, id: number) => id],
  (employees, id) => employees.find((e) => e.id === id)
);

export const selectEmployeeByName = createSelector(
  [selectEmployees, (_state: RootState, name: string) => name],
  (employees, name) => employees.find((e) => e.name === name)
);

export const selectEmployeeByUserCode = createSelector(
  [selectEmployees, (_state: RootState, userCode: string) => userCode],
  (employees, userCode) => employees.find((e) => e.user_code === userCode)
);

export const selectEmployeesByBranch = createSelector(
  [selectEmployees, (_state: RootState, branchCode: string) => branchCode],
  (employees, branchCode) => employees.filter((e) => e.branch_code === branchCode)
);

export const selectEmployeesByDepartment = createSelector(
  [selectEmployees, (_state: RootState, department: string) => department],
  (employees, department) => employees.filter((e) => e.department === department)
);

export const selectEmployeesByDesignation = createSelector(
  [selectEmployees, (_state: RootState, designation: string) => designation],
  (employees, designation) => employees.filter((e) => e.designation === designation)
);

export const selectEmployeesByGender = createSelector(
  [selectEmployees, (_state: RootState, gender: number) => gender],
  (employees, gender) => employees.filter((e) => e.gender === gender)
);

export const selectMaleEmployees = createSelector([selectEmployees], (employees) =>
  employees.filter((e) => e.gender === 1)
);

export const selectFemaleEmployees = createSelector([selectEmployees], (employees) =>
  employees.filter((e) => e.gender === 2)
);

export const selectEmployeesWithPhone = createSelector([selectEmployees], (employees) =>
  employees.filter((e) => e.phone && e.phone.trim() !== '')
);

export const selectEmployeesWithMiddleName = createSelector([selectEmployees], (employees) =>
  employees.filter((e) => e.middle_name && e.middle_name !== '-' && e.middle_name.trim() !== '')
);

export const selectEmployeesByJoinDateRange = createSelector(
  [
    selectEmployees,
    (_state: RootState, fromDate: string) => fromDate,
    (_state: RootState, _fromDate: string, toDate: string) => toDate,
  ],
  (employees, fromDate, toDate) => {
    const from = new Date(fromDate);
    const to = new Date(toDate);
    return employees.filter((e) => {
      if (!e.join_date) return false;
      const joinDate = new Date(e.join_date);
      return joinDate >= from && joinDate <= to;
    });
  }
);

export const selectEmployeesByBirthMonth = createSelector(
  [selectEmployees, (_state: RootState, month: number) => month],
  (employees, month) => {
    return employees.filter((e) => {
      if (!e.birth_date) return false;
      const birthDate = new Date(e.birth_date);
      return birthDate.getMonth() + 1 === month;
    });
  }
);

export const selectEmployeeCount = createSelector(
  [selectEmployees],
  (employees) => employees.length
);

export const selectUniqueBranches = createSelector([selectEmployees], (employees) => {
  const branches = employees
    .map((e) => ({
      code: e.branch_code,
      name: e.branch_name,
    }))
    .filter((b) => b.code);
  const uniqueMap = new Map(branches.map((b) => [b.code, b]));
  return Array.from(uniqueMap.values()).sort((a, b) =>
    (a.name || a.code).localeCompare(b.name || b.code)
  );
});

export const selectUniqueDepartments = createSelector([selectEmployees], (employees) => {
  const departments = employees.map((e) => e.department);
  return [...new Set(departments)].filter(Boolean).sort();
});

export const selectUniqueDesignations = createSelector([selectEmployees], (employees) => {
  const designations = employees.map((e) => e.designation);
  return [...new Set(designations)].filter(Boolean).sort();
});

export const selectUniqueSubDepartments = createSelector([selectEmployees], (employees) => {
  const subDepartments = employees.map((e) => e.sub_department);
  return [...new Set(subDepartments)].filter(Boolean).sort();
});

export const selectEmployeesGroupedByBranch = createSelector(
  [selectEmployees],
  (employees) => {
    return employees.reduce(
      (acc, employee) => {
        const branchCode = employee.branch_code;
        if (!acc[branchCode]) {
          acc[branchCode] = [];
        }
        acc[branchCode].push(employee);
        return acc;
      },
      {} as Record<string, typeof employees>
    );
  }
);

export const selectEmployeesGroupedByDepartment = createSelector(
  [selectEmployees],
  (employees) => {
    return employees.reduce(
      (acc, employee) => {
        const department = employee.department;
        if (!acc[department]) {
          acc[department] = [];
        }
        acc[department].push(employee);
        return acc;
      },
      {} as Record<string, typeof employees>
    );
  }
);

export const selectEmployeesGroupedByDesignation = createSelector(
  [selectEmployees],
  (employees) => {
    return employees.reduce(
      (acc, employee) => {
        const designation = employee.designation || 'Unassigned';
        if (!acc[designation]) {
          acc[designation] = [];
        }
        acc[designation].push(employee);
        return acc;
      },
      {} as Record<string, typeof employees>
    );
  }
);

export const selectBranchEmployeeCount = createSelector([selectEmployees], (employees) => {
  const branchCount: Record<string, { branch: string; count: number }> = {};

  employees.forEach((employee) => {
    const branch = employee.branch_code;
    if (!branchCount[branch]) {
      branchCount[branch] = {
        branch: employee.branch_name || employee.branch_code,
        count: 0,
      };
    }
    branchCount[branch].count += 1;
  });

  return Object.values(branchCount).sort((a, b) => b.count - a.count);
});

export const selectDepartmentEmployeeCount = createSelector(
  [selectEmployees],
  (employees) => {
    const deptCount: Record<string, { department: string; count: number }> = {};

    employees.forEach((employee) => {
      const dept = employee.department;
      if (!deptCount[dept]) {
        deptCount[dept] = {
          department: dept,
          count: 0,
        };
      }
      deptCount[dept].count += 1;
    });

    return Object.values(deptCount).sort((a, b) => b.count - a.count);
  }
);

export const selectRecentJoinedEmployees = createSelector([selectEmployees], (employees) => {
  return employees
    .filter((e) => e.join_date)
    .sort((a, b) => {
      const dateA = new Date(a.join_date || 0);
      const dateB = new Date(b.join_date || 0);
      return dateB.getTime() - dateA.getTime();
    })
    .slice(0, 10);
});

export const selectUpcomingBirthdays = createSelector([selectEmployees], (employees) => {
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentDay = today.getDate();

  return employees
    .filter((e) => e.birth_date)
    .map((e) => {
      const birthDate = new Date(e.birth_date!);
      return {
        ...e,
        birthMonth: birthDate.getMonth(),
        birthDay: birthDate.getDate(),
      };
    })
    .filter((e) => {
      if (e.birthMonth === currentMonth) {
        return e.birthDay >= currentDay;
      }
      return e.birthMonth > currentMonth;
    })
    .sort((a, b) => {
      if (a.birthMonth !== b.birthMonth) {
        return a.birthMonth - b.birthMonth;
      }
      return a.birthDay - b.birthDay;
    })
    .slice(0, 10);
});

export const selectEmployeeStatistics = createSelector([selectEmployees], (employees) => {
  return {
    total: employees.length,
    male: employees.filter((e) => e.gender === 1).length,
    female: employees.filter((e) => e.gender === 2).length,
    withPhone: employees.filter((e) => e.phone && e.phone.trim() !== '').length,
    uniqueBranches: new Set(employees.map((e) => e.branch_code)).size,
    uniqueDepartments: new Set(employees.map((e) => e.department)).size,
  };
});
/**
 * Fake data for the MSW handlers. Shapes follow types.ts, the store's User
 * and what the hooks read from each response. Placeholders only: no real
 * people, accounts or companies.
 */
import type { User } from "@/store";
import type { Bank, Payment } from "@/types";
import type { Invite } from "@/services/invite";

export const tokens = {
  accessToken: "test-access-token",
  refreshToken: "test-refresh-token",
};

export const refreshedTokens = {
  accessToken: "test-access-token-2",
  refreshToken: "test-refresh-token-2",
};

export const country = {
  id: "country-ng",
  name: "Nigeria",
  iso2: "NG",
  currency: "NGN",
};

export const user: User = {
  id: "user-1",
  email: "employee@example.com",
  firstname: "Test",
  lastname: "Employee",
  phonenumber: "+2348000000000",
  country: { id: country.id, currency: country.currency },
};

export const company = { id: "company-a", name: "Example Company A" };
export const companyB = { id: "company-b", name: "Example Company B" };

/** GET /me/employments: one entry per company the person works for. */
export const employments = [
  { id: "employee-a", company },
  { id: "employee-b", company: companyB },
];

export const dashboard = {
  amountEarnedThisMonth: 150000,
  daysLeftInMonth: 12,
  totalSalary: 300000,
  lastSixMonthsSalaries: [
    { month: "Jan", earnings: 300000 },
    { month: "Feb", earnings: 300000 },
  ],
};

export const payrollHistory: Payment[] = [
  {
    id: "payslip-1",
    netSalary: "245000",
    createdAt: "2026-01-28T10:00:00.000Z",
    payoutStatus: "successful",
    employee: { company: { name: company.name } },
  },
  {
    id: "payslip-2",
    netSalary: "245000",
    createdAt: "2026-02-27T10:00:00.000Z",
    payoutStatus: "successful",
    employee: { company: { name: company.name } },
  },
];

export const pageMeta = {
  total: payrollHistory.length,
  perPage: 10,
  pageCount: 1,
  page: 1,
  pagingCounter: 1,
  hasPrevPage: false,
  hasNextPage: false,
  previousPage: null,
  nextPage: null,
};

/** One payroll row as GET /employee-payrolls/payslip/:id returns it. */
export const payslip = {
  id: "payslip-1",
  salary: 300000,
  proratedSalary: 300000,
  netSalary: 245000,
  salaryBreakdown: [
    { name: "Basic", value: 60 },
    { name: "Housing", value: 40 },
  ],
  bonuses: [],
  tax: { amount: 30000 },
  pension: { employeeContribution: 24000 },
  nhf: { amount: 1000 },
  payroll: { proRateMonth: "January", year: 2026 },
  employee: {
    id: "employee-a",
    firstname: user.firstname,
    lastname: user.lastname,
    groups: [],
    company: { name: company.name },
  },
};

export const invite: Invite = {
  email: "invitee@example.com",
  firstname: "New",
  lastname: "Starter",
  country: country.id,
  company: { name: company.name, country: country.id },
};

export const banks: Bank[] = [
  { id: "bank-1", name: "Example Bank", code: "000" },
  { id: "bank-2", name: "Sample Bank", code: "001" },
];

export const resolvedAccount = { accountName: "TEST EMPLOYEE" };

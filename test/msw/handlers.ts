/**
 * MSW handlers for the endpoints the app calls. Every body uses the
 * backend envelope { message, data } (plus meta on paginated lists).
 * Override one in a test with server.use(...).
 */
import { http, HttpResponse } from "msw";
import * as fixtures from "./fixtures";

/** Set as VITE_API_URL for tests in vite.config.ts. */
export const API_URL = "http://api.test";

export const api = (path: string) => `${API_URL}/${path}`;

export const ok = <T>(data: T, extra: Record<string, unknown> = {}) =>
  HttpResponse.json({ message: "success", data, ...extra });

export const handlers = [
  // auth
  http.post(api("auth/login"), () =>
    ok({ ...fixtures.tokens, user: fixtures.user })
  ),
  http.post(api("auth/signup"), () =>
    ok({ ...fixtures.tokens, user: fixtures.user })
  ),
  http.post(api("auth/tokens"), () => ok(fixtures.refreshedTokens)),
  http.get(api("auth/tokens"), () => ok(fixtures.refreshedTokens)),

  // profile
  http.get(api("users/me"), () => ok(fixtures.user)),
  http.put(api("users/me"), async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return ok({ ...fixtures.user, ...body });
  }),

  // pay
  http.get(api("dashboards/employees"), () => ok(fixtures.dashboard)),
  http.get(api("employee-payrolls/payroll-history"), () =>
    ok(fixtures.payrollHistory, { meta: fixtures.pageMeta })
  ),
  http.get(api("employee-payrolls/payslip/:payslipId"), ({ params }) =>
    params.payslipId === fixtures.payslip.id
      ? ok(fixtures.payslip)
      : HttpResponse.json(
          { message: "payslip not found", data: null },
          { status: 404 }
        )
  ),

  // invite and joining
  http.get(api("employees/onboard/:token"), () => ok(fixtures.invite)),
  http.put(api("employees/onboard"), () => ok(null)),
  http.post(api("employees/join"), () => ok(null)),
  http.get(api("countries"), () => ok([fixtures.country])),

  // banks (the bank form is off until M01-06, but the hooks still exist)
  http.get(api("payouts/:countryId/banks"), () => ok(fixtures.banks)),
  http.post(api("payments/resolve-account"), () =>
    ok(fixtures.resolvedAccount)
  ),
];

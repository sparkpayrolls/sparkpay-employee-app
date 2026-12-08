/**
 * MSW handlers for the endpoints the app calls. Every body uses the
 * backend envelope { message, data } (plus meta on paginated lists).
 * Override one in a test with server.use(...).
 */
import {
  http,
  HttpResponse,
  type DefaultBodyType,
  type HttpResponseResolver,
  type PathParams,
} from "msw";
import * as fixtures from "./fixtures";

/** VITE_API_URL is set for tests in vite.config.ts (test.env). */
export const API_URL = import.meta.env.VITE_API_URL as string;

export const api = (path: string) => `${API_URL}/${path}`;

export const ok = <T>(data: T, extra: Record<string, unknown> = {}) =>
  HttpResponse.json({ message: "success", data, ...extra });

/**
 * Endpoints behind JwtGuard answer 401 without a Bearer token, so a page
 * that stopped sending it fails its test.
 */
const signedIn =
  <P extends PathParams>(
    resolver: HttpResponseResolver<P, DefaultBodyType>
  ): HttpResponseResolver<P, DefaultBodyType> =>
  (args) => {
    const auth = args.request.headers.get("Authorization") ?? "";
    const token = auth.replace(/^Bearer /, "");
    if (!auth.startsWith("Bearer ") || !token || token === "null") {
      return HttpResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    return resolver(args);
  };

export const handlers = [
  // auth (public)
  http.post(api("auth/login"), () =>
    ok({ ...fixtures.tokens, user: fixtures.user })
  ),
  http.post(api("auth/signup"), () =>
    ok({ ...fixtures.tokens, user: fixtures.user })
  ),
  http.post(api("auth/tokens"), () => ok(fixtures.refreshedTokens)),
  http.get(api("auth/tokens"), () => ok(fixtures.refreshedTokens)),

  // profile
  http.get(
    api("users/me"),
    signedIn(() => ok(fixtures.user))
  ),
  http.put(
    api("users/me"),
    signedIn(async ({ request }) => {
      const body = (await request.json()) as Record<string, unknown>;
      return ok({ ...fixtures.user, ...body });
    })
  ),

  // employment context (F-01)
  http.get(
    api("me/employments"),
    signedIn(() => ok(fixtures.employments))
  ),

  // pay
  http.get(
    api("dashboards/employees"),
    signedIn(() => ok(fixtures.dashboard))
  ),
  http.get(
    api("employee-payrolls/payroll-history"),
    signedIn(() => ok(fixtures.payrollHistory, { meta: fixtures.pageMeta }))
  ),
  http.get(
    api("employee-payrolls/payslip/:payslipId"),
    signedIn(({ params }) =>
      params.payslipId === fixtures.payslip.id
        ? ok(fixtures.payslip)
        : HttpResponse.json(
            { message: "payslip not found", data: null },
            { status: 404 }
          )
    )
  ),

  // invite and joining. The invite lookup, countries and the legacy
  // onboarding update are used before the person has an account.
  http.get(api("employees/onboard/:token"), () => ok(fixtures.invite)),
  http.put(api("employees/onboard"), () => ok(null)),
  http.get(api("countries"), () => ok([fixtures.country])),
  http.post(
    api("employees/join"),
    signedIn(() => ok(null))
  ),

  // banks (the bank form is off until M01-06, but the hooks still exist)
  http.get(
    api("payouts/:countryId/banks"),
    signedIn(() => ok(fixtures.banks))
  ),
  http.post(
    api("payments/resolve-account"),
    signedIn(() => ok(fixtures.resolvedAccount))
  ),
];

import { beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { $api } from "@/services/api";
import { server } from "./server";
import { api } from "./handlers";
import * as fixtures from "./fixtures";

const authed = { Authorization: `Bearer ${fixtures.tokens.accessToken}` };

describe("MSW handlers", () => {
  beforeEach(() => {
    localStorage.setItem("accessToken", fixtures.tokens.accessToken);
  });

  it.each([
    ["GET", "users/me", fixtures.user],
    ["GET", "me/employments", fixtures.employments],
    ["GET", "dashboards/employees", fixtures.dashboard],
    ["GET", "employee-payrolls/payroll-history", fixtures.payrollHistory],
    ["GET", "employee-payrolls/payslip/payslip-1", fixtures.payslip],
    ["GET", "employees/onboard/invite-token", fixtures.invite],
    ["GET", "countries", [fixtures.country]],
    ["GET", "payouts/country-ng/banks", fixtures.banks],
    ["POST", "payments/resolve-account", fixtures.resolvedAccount],
    ["POST", "auth/login", { ...fixtures.tokens, user: fixtures.user }],
    ["POST", "auth/signup", { ...fixtures.tokens, user: fixtures.user }],
    ["POST", "employees/join", null],
    ["PUT", "employees/onboard", null],
  ])("%s /%s answers with the { message, data } envelope", async (method, path, data) => {
    const response = await fetch(api(path), {
      method,
      headers: { "Content-Type": "application/json", ...authed },
      body: method === "GET" ? undefined : "{}",
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(typeof body.message).toBe("string");
    expect(body.data).toEqual(data);
  });

  it.each([
    ["GET", "users/me"],
    ["GET", "me/employments"],
    ["GET", "dashboards/employees"],
    ["GET", "employee-payrolls/payroll-history"],
    ["GET", "employee-payrolls/payslip/payslip-1"],
    ["POST", "employees/join"],
    ["GET", "payouts/country-ng/banks"],
    ["POST", "payments/resolve-account"],
  ])("%s /%s is 401 without a token", async (method, path) => {
    const withNone = await fetch(api(path), { method });
    // what the app sends when nothing is stored
    const withNull = await fetch(api(path), {
      method,
      headers: { Authorization: "Bearer null" },
    });

    expect(withNone.status).toBe(401);
    expect(withNull.status).toBe(401);
  });

  it("serves both refresh routes", async () => {
    const post = await fetch(api("auth/tokens"), { method: "POST", body: "{}" });
    const get = await fetch(api("auth/tokens?refreshToken=x"));

    expect((await post.json()).data).toEqual(fixtures.refreshedTokens);
    expect((await get.json()).data).toEqual(fixtures.refreshedTokens);
  });

  it("returns pagination meta with the payroll history", async () => {
    const { meta } = await $api.get("employee-payrolls/payroll-history");

    expect(meta).toEqual(fixtures.pageMeta);
  });

  it("echoes profile changes from PUT /users/me", async () => {
    const { data } = await $api.put<{ firstname: string }>("users/me", {
      firstname: "Changed",
    });

    expect(data.firstname).toBe("Changed");
  });

  it("404s an unknown payslip", async () => {
    await expect(
      $api.get("employee-payrolls/payslip/someone-elses")
    ).rejects.toMatchObject({ status: 404 });
  });

  it("fails a request that has no handler instead of letting it out", async () => {
    await expect(fetch(api("no-such-endpoint"))).rejects.toThrow();
  });

  it("can be overridden per test", async () => {
    server.use(
      http.get(api("users/me"), () =>
        HttpResponse.json({ message: "nope" }, { status: 403 })
      )
    );

    await expect($api.get("users/me")).rejects.toMatchObject({ status: 403 });
  });
});

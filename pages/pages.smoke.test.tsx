/**
 * One smoke test per page: rendered the way App.tsx renders it, with the
 * API answered by the MSW handlers in test/msw.
 */
import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { server } from "@/test/msw/server";
import { api } from "@/test/msw/handlers";
import useStore from "@/store";
import { renderPage, signIn } from "@/test/renderPage";
import * as fixtures from "@/test/msw/fixtures";
import AIAssistant from "./AIAssistant";
import AcceptInvite from "./AcceptInvite";
import Accounts from "./Accounts";
import Dashboard from "./Dashboard";
import Login from "./Login";
import NewReimbursement from "./NewReimbursement";
import Notifications from "./Notifications";
import PayslipDetail from "./PayslipDetail";
import Payslips from "./Payslips";
import ReimbursementDetail from "./ReimbursementDetail";
import Reimbursements from "./Reimbursements";
import SalaryAdvance from "./SalaryAdvance";
import Settings from "./Settings";

describe("page smoke tests", () => {
  afterEach(() => {
    localStorage.clear();
    useStore.setState({ user: null });
  });

  it("Login signs in and goes to the dashboard", async () => {
    renderPage(<Login />, { path: "/login" });

    expect(screen.getByText("Welcome to Sparkpay")).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText("Email or Phone"), {
      target: { value: fixtures.user.email },
    });
    fireEvent.change(screen.getByPlaceholderText("Password"), {
      target: { value: "not-a-real-password" },
    });
    await waitFor(() =>
      expect(
        (screen.getByRole("button", { name: "Log In" }) as HTMLButtonElement)
          .disabled
      ).toBe(false)
    );
    fireEvent.click(screen.getByRole("button", { name: "Log In" }));

    expect(await screen.findByText("dashboard screen")).toBeTruthy();
    expect(localStorage.getItem("accessToken")).toBe(fixtures.tokens.accessToken);
  });

  it("AcceptInvite shows the company from the invite", async () => {
    renderPage(<AcceptInvite />, {
      path: "/accept-invite",
      url: "/accept-invite?token=invite-token",
    });

    expect(
      await screen.findByText(`You're invited to join ${fixtures.company.name}`)
    ).toBeTruthy();
  });

  it("Dashboard greets the person and lists recent payments", async () => {
    signIn();
    renderPage(<Dashboard />, { path: "/app/dashboard" });

    expect(
      await screen.findByText(`Welcome, ${fixtures.user.firstname}!`)
    ).toBeTruthy();
    expect(await screen.findByText("2026-01-28")).toBeTruthy();
    expect(screen.getByText("12 days")).toBeTruthy();
  });

  it("Payslips lists the payroll history", async () => {
    signIn();
    renderPage(<Payslips />, { path: "/app/payslips" });

    expect(await screen.findByText("January 2026")).toBeTruthy();
    expect(screen.getByText("February 2026")).toBeTruthy();
    // ignore the company switcher's options
    expect(
      screen.getAllByText(fixtures.company.name, { ignore: "option" })
    ).toHaveLength(2);
  });

  it("PayslipDetail shows the payslip", async () => {
    signIn();
    renderPage(<PayslipDetail />, {
      path: "/app/payslip/:payslipId",
      url: `/app/payslip/${fixtures.payslip.id}`,
    });

    expect(
      await screen.findByText("Pay statement for January 2026")
    ).toBeTruthy();
    // on screen and in the printable copy for the PDF
    expect(screen.getAllByText(fixtures.company.name).length).toBeGreaterThan(0);
  });

  it("PayslipDetail shows not found for someone else's payslip", async () => {
    signIn();
    renderPage(<PayslipDetail />, {
      path: "/app/payslip/:payslipId",
      url: "/app/payslip/someone-elses",
    });

    expect(await screen.findByText("Payslip Not Found")).toBeTruthy();
    expect(
      screen.queryByText(fixtures.company.name, { ignore: "option" })
    ).toBeNull();
  });

  it("Settings shows the profile, and Logout signs out", async () => {
    signIn();
    renderPage(<Settings />, { path: "/app/settings" });

    expect(
      await screen.findByText(
        `${fixtures.user.firstname} ${fixtures.user.lastname}`
      )
    ).toBeTruthy();
    const profileUpdates: Request[] = [];
    server.use(
      http.put(api("users/me"), ({ request }) => {
        profileUpdates.push(request);
        return HttpResponse.json({ message: "Unauthorized" }, { status: 401 });
      })
    );
    fireEvent.click(screen.getByText("Logout"));

    expect(await screen.findByText("login screen")).toBeTruthy();
    expect(localStorage.getItem("accessToken")).toBeNull();
    expect(localStorage.getItem("refreshToken")).toBeNull();
    expect(useStore.getState().user).toBeNull();
    // Logout sits inside the profile form: it must not also submit it
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(profileUpdates).toHaveLength(0);
  });

  it("Accounts points to HR for bank changes", async () => {
    signIn();
    renderPage(<Accounts />, { path: "/app/accounts" });

    expect(await screen.findByText("Change your salary account")).toBeTruthy();
  });

  it.each([
    ["Notifications", <Notifications />, "/app/notifications"],
    ["Reimbursements", <Reimbursements />, "/app/reimbursements"],
    ["New Reimbursement", <NewReimbursement />, "/app/reimbursements/new"],
    ["Reimbursement", <ReimbursementDetail />, "/app/reimbursements/:id"],
    ["Salary Advance", <SalaryAdvance />, "/app/salary-advance"],
  ])("%s is coming soon", async (title, page, path) => {
    signIn();
    renderPage(page, { path, url: path.replace(":id", "r-1") });

    expect(await screen.findByText("Coming soon")).toBeTruthy();
    expect(screen.getByRole("heading", { name: title })).toBeTruthy();
  });

  it("AIAssistant renders nothing yet (not routed)", () => {
    const { container } = renderPage(<AIAssistant />, { path: "/assistant" });

    expect(container.innerHTML).toBe("");
  });
});

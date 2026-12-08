/** F-01: the employment switcher in the layout. */
import { describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { http } from "msw";
import useEmploymentStore from "@/store/employment";
import Dashboard from "@/pages/Dashboard";
import Settings from "@/pages/Settings";
import { renderPage, signIn } from "@/test/renderPage";
import { server } from "@/test/msw/server";
import { api, ok } from "@/test/msw/handlers";
import * as fixtures from "@/test/msw/fixtures";

const [a, b] = fixtures.employments;
const switcher = () => screen.findByRole("combobox", { name: "Company" });

/** x-employment-id of every dashboard request */
const recordDashboardRequests = () => {
  const seen: (string | null)[] = [];
  server.use(
    http.get(api("dashboards/employees"), ({ request }) => {
      seen.push(request.headers.get("x-employment-id"));
      return ok(fixtures.dashboard);
    })
  );
  return seen;
};

describe("EmploymentSwitcher", () => {
  it("lists both companies and starts on the first", async () => {
    signIn();
    renderPage(<Dashboard />, { path: "/app/dashboard" });

    const select = (await switcher()) as HTMLSelectElement;
    const options = Array.from(select.options).map((o) => o.textContent);
    expect(options).toEqual([a.company.name, b.company.name]);
    expect(select.value).toBe(a.id);
  });

  it("switching to company B reloads the page's data with B's employment id", async () => {
    signIn();
    const seen = recordDashboardRequests();
    renderPage(<Dashboard />, { path: "/app/dashboard" });
    await waitFor(() => expect(seen).toEqual([a.id]));

    fireEvent.change(await switcher(), { target: { value: b.id } });

    await waitFor(() => expect(seen).toEqual([a.id, b.id]));
    expect(useEmploymentStore.getState().selectedId).toBe(b.id);
  });

  it("is not shown to someone with one employment", async () => {
    signIn();
    server.use(http.get(api("me/employments"), () => ok([a])));
    const seen = recordDashboardRequests();
    renderPage(<Dashboard />, { path: "/app/dashboard" });

    expect(
      await screen.findByText(`Welcome, ${fixtures.user.firstname}!`)
    ).toBeTruthy();
    expect(screen.queryByRole("combobox", { name: "Company" })).toBeNull();
    // the single employment is still sent
    await waitFor(() => expect(seen).toEqual([a.id]));
  });

  it("falls back to the first employment when the stored one is gone", async () => {
    signIn();
    useEmploymentStore.setState({ selectedId: "employment-no-longer-listed" });
    const seen = recordDashboardRequests();
    renderPage(<Dashboard />, { path: "/app/dashboard" });

    expect(((await switcher()) as HTMLSelectElement).value).toBe(a.id);
    await waitFor(() => expect(seen).toEqual([a.id]));
  });

  it("keeps the app working on a backend without GET /me/employments", async () => {
    signIn();
    server.use(
      http.get(api("me/employments"), () =>
        Response.json({ message: "Cannot GET" }, { status: 404 })
      )
    );
    const seen = recordDashboardRequests();
    renderPage(<Dashboard />, { path: "/app/dashboard" });

    expect(
      await screen.findByText(`Welcome, ${fixtures.user.firstname}!`)
    ).toBeTruthy();
    expect(screen.queryByRole("combobox", { name: "Company" })).toBeNull();
    await waitFor(() => expect(seen).toEqual([null]));
  });

  it("log-out clears the selected employment", async () => {
    signIn();
    renderPage(<Settings />, { path: "/app/settings" });
    fireEvent.change(await switcher(), { target: { value: b.id } });
    expect(useEmploymentStore.getState().selectedId).toBe(b.id);

    fireEvent.click(await screen.findByText("Logout"));

    expect(await screen.findByText("login screen")).toBeTruthy();
    expect(useEmploymentStore.getState().selectedId).toBeNull();
    expect(useEmploymentStore.getState().employments).toEqual([]);
  });
});

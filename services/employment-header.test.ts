/** F-01: every API call sends the selected employment as x-employment-id. */
import { describe, expect, it } from "vitest";
import { http } from "msw";
import { $api } from "./api";
import useEmploymentStore from "@/store/employment";
import { server } from "@/test/msw/server";
import { api, ok } from "@/test/msw/handlers";
import { employments, tokens } from "@/test/msw/fixtures";

/** Records the x-employment-id header of each request to a path. */
const recordHeader = (method: "get" | "post", path: string) => {
  const seen: (string | null)[] = [];
  server.use(
    http[method](api(path), ({ request }) => {
      seen.push(request.headers.get("x-employment-id"));
      return ok({ accessToken: "a", refreshToken: "r" });
    })
  );
  return seen;
};

describe("x-employment-id header", () => {
  it("is sent with the selected employment", async () => {
    localStorage.setItem("accessToken", tokens.accessToken);
    useEmploymentStore.getState().setEmployments(employments);
    useEmploymentStore.getState().select(employments[1].id);
    const seen = recordHeader("get", "dashboards/employees");

    await $api.get("dashboards/employees");

    expect(seen).toEqual([employments[1].id]);
  });

  it("is left out when no employment is selected", async () => {
    const seen = recordHeader("get", "dashboards/employees");

    await $api.get("dashboards/employees");

    expect(seen).toEqual([null]);
  });

  it("is not sent from a stored choice until the employment list confirms it", async () => {
    // e.g. app start, or a session that ended without log-out
    localStorage.setItem("accessToken", tokens.accessToken);
    useEmploymentStore.setState({ employments: [], selectedId: employments[1].id });
    const seen = recordHeader("get", "users/me");

    await $api.get("users/me");

    expect(seen).toEqual([null]);
  });

  it("is sent to endpoints that only start like the employments list", async () => {
    localStorage.setItem("accessToken", tokens.accessToken);
    useEmploymentStore.getState().setEmployments(employments);
    const seen = recordHeader("get", "me/employments-history");

    await $api.get("me/employments-history");

    expect(seen).toEqual([employments[0].id]);
  });

  it("is never sent to auth endpoints", async () => {
    useEmploymentStore.getState().setEmployments(employments);
    const seen = recordHeader("post", "auth/login");

    await $api.post("auth/login", { username: "a@example.com", password: "x" });

    expect(seen).toEqual([null]);
  });

  it("is not sent when listing employments (the list is where the choice comes from)", async () => {
    localStorage.setItem("accessToken", tokens.accessToken);
    useEmploymentStore.setState({ selectedId: "stale-employment" });
    const seen = recordHeader("get", "me/employments");

    await $api.get("me/employments");

    expect(seen).toEqual([null]);
  });

  it("cannot be overridden by a caller to act in another employment", async () => {
    localStorage.setItem("accessToken", tokens.accessToken);
    useEmploymentStore.getState().setEmployments(employments);
    const seen = recordHeader("get", "dashboards/employees");

    await $api.get("dashboards/employees", {
      headers: { "x-employment-id": "someone-elses" },
    });

    expect(seen).toEqual([employments[0].id]);
  });
});

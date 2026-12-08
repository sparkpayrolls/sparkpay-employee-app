import { afterAll, afterEach, beforeAll } from "vitest";
import { cleanup } from "@testing-library/react";
import useStore from "@/store";
import useEmploymentStore from "@/store/employment";
import { server } from "./msw/server";

// Any request without a handler fails the test instead of going out
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  localStorage.clear();
  sessionStorage.clear();
  useStore.setState({ user: null });
  useEmploymentStore.getState().clear();
});
afterAll(() => server.close());

import { describe, expect, it } from "vitest";
import useEmploymentStore, { EMPLOYMENT_STORAGE_KEY } from "./employment";
import { employments } from "@/test/msw/fixtures";

const [a, b] = employments;

describe("employment store", () => {
  it("selects the first employment when none is selected", () => {
    useEmploymentStore.getState().setEmployments(employments);

    expect(useEmploymentStore.getState().selectedId).toBe(a.id);
  });

  it("keeps a selection that is still in the list", () => {
    useEmploymentStore.setState({ selectedId: b.id });

    useEmploymentStore.getState().setEmployments(employments);

    expect(useEmploymentStore.getState().selectedId).toBe(b.id);
  });

  it("falls back to the first when the stored one is no longer in the list", () => {
    useEmploymentStore.setState({ selectedId: "employee-from-a-left-company" });

    useEmploymentStore.getState().setEmployments(employments);

    expect(useEmploymentStore.getState().selectedId).toBe(a.id);
  });

  it("selects nothing when the person has no employments", () => {
    useEmploymentStore.setState({ selectedId: a.id });

    useEmploymentStore.getState().setEmployments([]);

    expect(useEmploymentStore.getState().selectedId).toBeNull();
  });

  it("ignores a switch to an employment that is not in the list", () => {
    useEmploymentStore.getState().setEmployments(employments);

    useEmploymentStore.getState().select("someone-elses-employment");

    expect(useEmploymentStore.getState().selectedId).toBe(a.id);
  });

  it("keeps the selection across reloads in localStorage", () => {
    useEmploymentStore.getState().setEmployments(employments);
    useEmploymentStore.getState().select(b.id);

    const stored = JSON.parse(localStorage.getItem(EMPLOYMENT_STORAGE_KEY)!);
    expect(stored.state).toEqual({ selectedId: b.id });
  });

  it("clear() forgets the list and the selection", () => {
    useEmploymentStore.getState().setEmployments(employments);

    useEmploymentStore.getState().clear();

    expect(useEmploymentStore.getState().selectedId).toBeNull();
    expect(useEmploymentStore.getState().employments).toEqual([]);
  });
});

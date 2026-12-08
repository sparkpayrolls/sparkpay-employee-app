import { $api } from "./api";
import useEmploymentStore, { type Employment } from "@/store/employment";

/**
 * Loads the person's employments into the store. A backend without
 * GET /me/employments (or any failure) leaves the list empty, so the app
 * sends no x-employment-id and works as before.
 */
export const loadEmployments = async (): Promise<void> => {
  let employments: Employment[] = [];
  try {
    const { data } = await $api.get<Employment[]>("me/employments");
    employments = Array.isArray(data) ? data : [];
  } catch {
    employments = [];
  }
  useEmploymentStore.getState().setEmployments(employments);
};

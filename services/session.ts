import useStore from "@/store";
import useEmploymentStore, { EMPLOYMENT_STORAGE_KEY } from "@/store/employment";

/**
 * Log-out: forget the tokens and everything kept for this person. Calls no
 * API, so it works offline and after the tokens have expired.
 */
export const clearSession = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  sessionStorage.clear();
  useStore.setState({ user: null });
  useEmploymentStore.getState().clear();
  localStorage.removeItem(EMPLOYMENT_STORAGE_KEY);
};

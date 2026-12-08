import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** One company the signed-in person works for, from GET /me/employments. */
export interface Employment {
  /** The employee record's id: sent as x-employment-id. */
  id: string;
  company: { id: string; name: string };
}

interface EmploymentState {
  employments: Employment[];
  /** The employment the app acts in. Persisted; cleared on log-out. */
  selectedId: string | null;
  /** Stores the list and keeps the selection valid: the stored one if it
   *  is still listed, otherwise the first (or none). */
  setEmployments: (employments: Employment[]) => void;
  /** Switches employment. Ignores ids that are not in the list. */
  select: (id: string) => void;
  clear: () => void;
}

export const EMPLOYMENT_STORAGE_KEY = "employment";

const useEmploymentStore = create<EmploymentState>()(
  persist(
    (set, get) => ({
      employments: [],
      selectedId: null,
      setEmployments: (employments) => {
        const { selectedId } = get();
        const stillListed = employments.some(({ id }) => id === selectedId);
        set({
          employments,
          selectedId: stillListed ? selectedId : employments[0]?.id ?? null,
        });
      },
      select: (id) => {
        if (get().employments.some((employment) => employment.id === id)) {
          set({ selectedId: id });
        }
      },
      clear: () => set({ employments: [], selectedId: null }),
    }),
    {
      name: EMPLOYMENT_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      // only the choice is kept; the list is fetched again after a reload
      partialize: ({ selectedId }) => ({ selectedId }),
    }
  )
);

export default useEmploymentStore;

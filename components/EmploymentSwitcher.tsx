import React from "react";
import useEmploymentStore from "@/store/employment";

/**
 * Lets someone who works for more than one company choose which one the
 * app shows. Hidden for one company (or none).
 */
const EmploymentSwitcher: React.FC = () => {
  const employments = useEmploymentStore((state) => state.employments);
  const selectedId = useEmploymentStore((state) => state.selectedId);
  const select = useEmploymentStore((state) => state.select);

  if (employments.length < 2) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 px-4 pt-4 md:px-8">
      <label
        htmlFor="employment-switcher"
        className="text-sm font-medium text-subtext-light dark:text-subtext-dark"
      >
        Company
      </label>
      <select
        id="employment-switcher"
        value={selectedId ?? ""}
        onChange={(event) => select(event.target.value)}
        className="rounded-lg border-border-light bg-surface-light py-1 text-sm font-semibold text-text-light dark:border-border-dark dark:bg-surface-dark dark:text-text-dark"
      >
        {employments.map((employment) => (
          <option key={employment.id} value={employment.id}>
            {employment.company.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default EmploymentSwitcher;

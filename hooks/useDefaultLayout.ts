import { useEffect, useState } from "react";
import useStore, { User } from "@/store";
import { $api } from "@/services/api";
import { loadEmployments } from "@/services/employments";

export const useDefaultLayout = () => {
  const [isLoading, setIsLoading] = useState(true);
  const { user, setUser } = useStore();

  useEffect(() => {
    // employments load before the page shows, so its first requests already
    // carry the right x-employment-id
    Promise.all([
      $api
        .get<User>("users/me")
        .then(({ data }) => {
          setUser(data);
        })
        .catch((err) => console.error(err)),
      loadEmployments(),
    ]).finally(() => setIsLoading(false));
  }, []);

  return { isAuthenticated: !!user, isLoading };
};

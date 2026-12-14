import { useQuery } from "@tanstack/react-query";
import { FetchCategories } from "../networking/services/CategoriesService";

// Default categories + the user's own (from /user-category/available).
export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: FetchCategories,
    staleTime: 60 * 60 * 1000
  });
};

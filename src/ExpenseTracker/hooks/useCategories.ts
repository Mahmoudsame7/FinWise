import { useQuery } from "@tanstack/react-query";
import { FetchCategories } from "../networking/services/CategoriesService";

export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: FetchCategories,
    staleTime: 60 * 60 * 1000
  });
};
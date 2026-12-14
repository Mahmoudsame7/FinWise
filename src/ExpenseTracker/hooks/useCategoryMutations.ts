import { QueryClient, useMutation, useQueryClient } from "@tanstack/react-query";
import { AddCategory, DeleteCategory, UpdateCategory } from "../networking/services/CategoriesService";
import { useModalStore } from "../components/Modals/useModalStore";

// The API sends { message } on errors (e.g. 409 "You already have a category named ...").
export const getErrorMessage = (error: any, fallback = "Something went wrong, please try again.") => {
  const message = error?.message;
  if (Array.isArray(message)) return message.join("\n");
  return typeof message === "string" && message ? message : fallback;
};

// Renaming or deleting a category changes what transactions and summaries show.
const invalidateCategoryData = (client: QueryClient, includeTransactions: boolean) => {
  client.invalidateQueries({ queryKey: ['categories'] });
  if (includeTransactions) {
    client.invalidateQueries({ queryKey: ['transactions'] });
    client.invalidateQueries({ queryKey: ['summary'] });
    client.invalidateQueries({ queryKey: ['transactions-summary'] });
    client.invalidateQueries({ queryKey: ['search-transactions'] });
  }
};

// Add / update errors are shown inside the category form, so these hooks only refresh data.
export const useAddCategory = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: AddCategory,
    onSuccess: () => invalidateCategoryData(client, false),
  });
};

export const useUpdateCategory = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: UpdateCategory,
    onSuccess: () => invalidateCategoryData(client, true),
  });
};

export const useDeleteCategory = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: DeleteCategory,
    onSuccess: () => invalidateCategoryData(client, true),
    onError: (error) => {
      // e.g. 409 "Category is used by transactions; move or delete them first"
      useModalStore.getState().show('failure', getErrorMessage(error), "Couldn't Delete Category");
    },
  });
};

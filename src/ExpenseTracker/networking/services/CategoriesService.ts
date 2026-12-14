import CustomFetch from "../CustomFetch";
import { endpoints } from "../endpoints";

export type Category = {
  id: string;
  title: string;
  // null for app default categories, the owner's id for the user's own ones.
  userId: string | null;
  // true for app defaults, which can't be edited or deleted.
  isDefault: boolean;
};

export type CategoryInput = { title: string };

// Default categories plus the user's own ones.
export const FetchCategories = async (): Promise<Category[]> => {
  return CustomFetch(endpoints.availableCategories, {
    method: "GET",
    callerName: "Fetch Categories",
  });
};

export const AddCategory = async (data: CategoryInput): Promise<Category> => {
  return CustomFetch(endpoints.userCategories, {
    method: "POST",
    bodyReq: data as any,
    callerName: "Add Category",
  });
};

export const UpdateCategory = async ({ id, title }: { id: string } & CategoryInput): Promise<Category> => {
  return CustomFetch(endpoints.userCategories, {
    method: "PATCH",
    params: id as any,
    bodyReq: { title } as any,
    callerName: "Update Category",
  });
};

export const DeleteCategory = async (id: string): Promise<{ deleted: boolean }> => {
  return CustomFetch(endpoints.userCategories, {
    method: "DELETE",
    params: id as any,
    callerName: "Delete Category",
  });
};

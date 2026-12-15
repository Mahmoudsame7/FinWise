import z from "zod";

// Mirrors the backend's changePasswordSchema (PATCH /users/change-password/:id), plus the confirm field.
export const changePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, "Current password is required"),

        newPassword: z
            .string()
            .min(1, "New password is required")
            .min(8, "Password must be at least 8 characters")
            .max(72, "Password must be at most 72 characters"),

        confirmPassword: z.string().min(1, "Confirm password is required"),
    })
    .refine((data) => data.currentPassword !== data.newPassword, {
        message: "New password must be different from the current one",
        path: ["newPassword"],
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

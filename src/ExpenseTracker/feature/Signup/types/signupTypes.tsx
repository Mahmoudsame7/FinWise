import z from "zod";

export const createUserSchema = z
    .object({
        fullName: z.string().trim().min(1, "Full name is required"),


        email: z
            .string()
            .trim()
            .min(1, "Email is required")
            .email("Invalid email address"),

        password: z
            .string()
            .min(1, "Password is required")
            .min(8, "Password must be at least 8 characters"),

        confirmPassword: z
            .string()
            .min(1, "Confirm password is required"),

        mobileNumber: z
            .string()
            .min(1, "Mobile number is required")
            .regex(/^\+[1-9]\d{0,14}$/, "Invalid mobile number format"),

        dateOfBirth: z
            .date({
                error: "Date of birth is required",
            })
            .refine(
                (date) => date <= new Date(),
                "Date of birth cannot be in the future"
            ),
    })
    .refine(
        (data) => data.password === data.confirmPassword,
        {
            message: "Passwords do not match",
            path: ["confirmPassword"],
        }
    );

export type CreateUserFormValues = z.infer<typeof createUserSchema>;

import z from "zod";

export const updateUserSchema = z
    .object({
        fullName: z.string().trim().min(1, "Full name is required"),


        email: z
            .string()
            .trim()
            .min(1, "Email is required")
            .email("Invalid email address"),

       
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
    

export type UpdateUserFormValues = z.infer<typeof updateUserSchema>;

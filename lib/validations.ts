import { z } from "zod";

const yearSchema = z
  .number({ error: "Batch must be a valid year." })
  .int("Batch must be a valid year.")
  .min(1950)
  .max(2100);

const optionalNullableText = (maxLength: number) =>
  z
    .union([z.string().trim().max(maxLength), z.null()])
    .transform((value) =>
      typeof value === "string" && value.length === 0 ? null : value,
    );

export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const signupSchema = loginSchema.extend({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.email("Enter a valid email address."),
  batch: yearSchema.nullable(),
  company: optionalNullableText(120),
  skills: z.array(z.string().trim().min(1).max(50)).max(20, "Add up to 20 skills."),
  bio: optionalNullableText(500),
  avatar_url: z
    .union([z.url(), z.literal(""), z.null()])
    .transform((value) => value || null),
});

export const profileFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.email("Enter a valid email address."),
  batch: z
    .string()
    .trim()
    .regex(/^$|^\d{4}$/, "Batch must be a four-digit year.")
    .refine(
      (value) => value === "" || (Number(value) >= 1950 && Number(value) <= 2100),
      "Batch must be between 1950 and 2100.",
    ),
  company: z.string().trim(),
  skills: z.string().trim(),
  bio: z.string().trim(),
});

export const searchSchema = z.object({
  query: z.string().trim().optional().default(""),
  company: z.string().trim().optional().default(""),
  batch: z
    .string()
    .trim()
    .optional()
    .default("")
    .transform((value) => (value ? Number(value) : null))
    .pipe(yearSchema.nullable()),
  sort: z
    .enum(["relevance", "name", "batch_desc", "batch_asc", "recent"])
    .default("relevance"),
  page: z
    .string()
    .trim()
    .optional()
    .default("1")
    .transform((value) => Number(value))
    .pipe(z.number().int().min(1, "Page must be at least 1.")),
});

export const eventSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(2000),
  date: z.string().datetime("Provide a valid event date and time."),
});

export const eventFormSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(2000),
  date: z.string().trim().min(1, "Choose an event date."),
});

export const messageSchema = z.object({
  conversationId: z.uuid().optional(),
  receiverId: z.uuid("Missing receiver."),
  content: z.string().trim().min(1).max(2000),
});

export const readConversationSchema = z.object({
  conversationId: z.uuid(),
});

export const uuidRouteParamSchema = z.object({
  id: z.uuid("Invalid identifier."),
});

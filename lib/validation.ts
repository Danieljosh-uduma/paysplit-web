import { z } from "zod";

import { nairaToKobo } from "@/lib/money";

export const AMOUNT_MESSAGE = "Enter an amount like 50000 or 50000.00.";

export const optionalNairaAmount = z
  .string()
  .trim()
  .refine((value) => value === "" || nairaToKobo(value) !== null, AMOUNT_MESSAGE);

export const PASSWORD_RULES = "At least 8 characters, with one letter and one number.";

const email = z
  .string()
  .trim()
  .min(1, "Email address is required.")
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address.");

const password = z
  .string()
  .min(8, PASSWORD_RULES)
  .regex(/[A-Za-z]/, PASSWORD_RULES)
  .regex(/\d/, PASSWORD_RULES);

export const registerSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required."),
  last_name: z.string().trim().min(1, "Last name is required."),
  email,
  password,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required."),
});

export const profileSchema = z.object({
  country: z.string().trim().length(2, "Pick your country."),
  phone: z
    .string()
    .trim()
    .regex(/^\+?\d{7,15}$/, "Enter a phone number, for example +2348012345678."),
  expected_salary_day: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || (/^\d{1,2}$/.test(value) && Number(value) >= 1 && Number(value) <= 31),
      "Pick a day from 1 to 31.",
    ),
});

export const kycSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required."),
  last_name: z.string().trim().min(1, "Last name is required."),
  dob: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), "Use the form YYYY-MM-DD."),
  id_number: z
    .string()
    .trim()
    .regex(/^(?:\d{11}|[A-Za-z0-9]{16})$/, "Enter your 11-digit BVN/NIN or 16-character Virtual NIN."),
});

export type RegisterValues = z.infer<typeof registerSchema>;
export type LoginValues = z.infer<typeof loginSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
export type KycValues = z.infer<typeof kycSchema>;

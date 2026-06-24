export const isEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const isPhone = (value: string) =>
  /^(\+?\d{1,3}[\s-]?)?\d{10}$/.test(value.replace(/\s|-/g, ""));

export const isFilled = (value: unknown) =>
  typeof value === "string" && value.trim().length > 0;

export interface InquiryInput {
  name: string;
  phone: string;
  email: string;
  city: string;
  course: string;
  message?: string;
}

export function validateInquiry(data: Partial<InquiryInput>) {
  const errors: Partial<Record<keyof InquiryInput, string>> = {};

  if (!isFilled(data.name) || (data.name ?? "").trim().length < 2)
    errors.name = "Please enter your full name.";
  if (!isFilled(data.phone) || !isPhone(data.phone ?? ""))
    errors.phone = "Enter a valid 10-digit phone number.";
  if (!isFilled(data.email) || !isEmail(data.email ?? ""))
    errors.email = "Enter a valid email address.";
  if (!isFilled(data.city)) errors.city = "Please enter your city.";
  if (!isFilled(data.course)) errors.course = "Select a course of interest.";

  return { valid: Object.keys(errors).length === 0, errors };
}

export const ValidationMessages = {
  required: (field: string) => `${field} is required`,
  email: "Invalid email format",
  minLength: (length: number) => `Minimum ${length} characters required`,
  passwordMismatch: "Passwords do not match",
} as const;

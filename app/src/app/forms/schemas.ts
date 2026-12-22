import {
  email,
  maxLength,
  minLength,
  pattern,
  required,
  schema,
  SchemaPath,
  validate,
} from '@angular/forms/signals';

export const REQUIRED = $localize`:@@form.required:This field is required`;

export const emailSchema = schema<string>((path) => {
  required(path, { message: REQUIRED });
  email(path, { message: $localize`:@@form.invalidEmail:Enter a valid email address` });
});

/**
 * The rules of the API for the name of a user (see UserDtos.cs)
 */
export const nameSchema = schema<string>((path) => {
  required(path, { message: REQUIRED });
  pattern(path, /\S/, { message: REQUIRED });
  maxLength(path, 100);
});

/**
 * The rules of the API for a new password (see DependencyInjection.cs)
 */
export const newPasswordSchema = schema<string>((path) => {
  required(path, { message: REQUIRED });
  minLength(path, 8, { message: $localize`:@@form.passwordLength:At least 8 characters` });
  pattern(path, /[a-z]/, {
    message: $localize`:@@form.passwordLowercase:At least one lowercase letter`,
  });
  pattern(path, /[A-Z]/, {
    message: $localize`:@@form.passwordUppercase:At least one uppercase letter`,
  });
  pattern(path, /[0-9]/, { message: $localize`:@@form.passwordDigit:At least one number` });
});

/**
 * The field that repeats a new password
 */
export function repeats(path: SchemaPath<string>, password: SchemaPath<string>): void {
  validate(path, ({ value, valueOf }) =>
    value() === valueOf(password)
      ? undefined
      : {
          kind: 'passwordMismatch',
          message: $localize`:@@form.passwordMismatch:Passwords do not match`,
        },
  );
}

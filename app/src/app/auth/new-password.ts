import { minLength, pattern, required, schema } from '@angular/forms/signals';

/**
 * The rules of the API for a new password (see DependencyInjection.cs)
 */
export const newPasswordSchema = schema<string>((path) => {
  required(path, { message: 'Password is required' });
  minLength(path, 8, { message: 'Minimum 8 characters required' });
  pattern(path, /[a-z]/, { message: 'A lowercase letter is required' });
  pattern(path, /[A-Z]/, { message: 'An uppercase letter is required' });
  pattern(path, /[0-9]/, { message: 'A digit is required' });
});

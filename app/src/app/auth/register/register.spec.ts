import { openPage } from '../../testing';

describe('Register', () => {
  it('checks that the two passwords are the same', async () => {
    const { http, page, submitForm, whenStable } = await openPage('/register');

    submitForm({
      email: 'ada@example.com',
      password: 'Password123',
      confirmPassword: 'Password124',
    });
    await whenStable();

    expect(page.querySelector('#confirmPassword-error')?.textContent).toContain('do not match');
    http.expectNone('/api/v1/auth/register');
  });

  it('shows on the email that it is already taken', async () => {
    const { http, page, submitForm, whenStable } = await openPage('/register');

    submitForm({
      email: 'ada@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    http.expectOne('/api/v1/auth/register').flush(
      {
        errors: {
          DuplicateUserName: ["Username 'ada@example.com' is already taken."],
          DuplicateEmail: ["Email 'ada@example.com' is already taken."],
        },
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await whenStable();

    expect(page.querySelector('#email-error')?.textContent?.trim()).toBe(
      "Email 'ada@example.com' is already taken.",
    );
  });
});

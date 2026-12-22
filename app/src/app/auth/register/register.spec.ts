import { openPage, testUser } from '../../testing';

const NEW_USER = {
  Name: 'Ada',
  Email: 'ada@example.com',
  Password: 'Password123',
  'Confirm password': 'Password123',
};

describe('Register', () => {
  it('creates the account, signs in and saves the name', async () => {
    const { http, router, submitForm, textOf, whenStable } = await openPage('/register');

    submitForm(NEW_USER);
    http.expectOne('/api/v1/auth/register').flush(null);
    http.expectOne('/api/v1/auth/login?useSessionCookies=true').flush(null);
    const profile = http.expectOne({ method: 'PUT', url: '/api/v1/users/me' });
    profile.flush(testUser);
    await whenStable();

    expect(profile.request.body).toEqual({ name: 'Ada', image: null });
    expect(router.url).toBe('/');
    expect(textOf('nav')).toContain('Ada');
  });

  it('opens the home page even when only the name is not saved', async () => {
    const { http, router, submitForm, whenStable } = await openPage('/register');

    submitForm(NEW_USER);
    http.expectOne('/api/v1/auth/register').flush(null);
    http.expectOne('/api/v1/auth/login?useSessionCookies=true').flush(null);
    http
      .expectOne({ method: 'PUT', url: '/api/v1/users/me' })
      .flush(null, { status: 500, statusText: 'Internal Server Error' });
    http.expectOne({ method: 'GET', url: '/api/v1/users/me' }).flush({ ...testUser, name: null });
    await whenStable();

    expect(router.url).toBe('/');
  });

  it('checks that the two passwords are the same', async () => {
    const { http, page, submitForm } = await openPage('/register');

    await submitForm({ ...NEW_USER, 'Confirm password': 'Password124' });

    expect(page.textContent).toContain('Passwords do not match');
    http.expectNone('/api/v1/auth/register');
  });

  it('tells that the email is already taken', async () => {
    const { http, page, submitForm, textOf, whenStable } = await openPage('/register');

    submitForm(NEW_USER);
    http
      .expectOne('/api/v1/auth/register')
      .flush(
        { errors: { DuplicateEmail: ["Email 'ada@example.com' is already taken."] } },
        { status: 400, statusText: 'Bad Request' },
      );
    await whenStable();

    expect(page.querySelector('input[type=email]')?.getAttribute('aria-invalid')).toBe('true');
    expect(textOf('app-text-field:has([type=email]) [role=alert]')).toBe(
      'This email address already has an account',
    );
  });
});

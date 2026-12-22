import { openPage, testUser } from './testing';

describe('App', () => {
  it('asks for the login, then opens the requested page', async () => {
    const { http, router, submitForm, whenStable } = await openPage('/profile');
    expect(router.url).toBe('/login?returnUrl=%2Fprofile');
    expect(document.title).toBe('Login | Fullstack Basic Starter');

    submitForm({ Email: testUser.email, Password: 'Password123' });
    http.expectOne('/api/v1/auth/login?useSessionCookies=true').flush(null);
    http.expectOne('/api/v1/users/me').flush(testUser);
    await whenStable();

    expect(router.url).toBe('/profile');
    expect(document.title).toBe('Edit profile | Fullstack Basic Starter');
  });

  it('keeps the signed-in users away from the login page', async () => {
    const { router } = await openPage('/login', testUser);

    expect(router.url).toBe('/');
    expect(document.title).toBe('Fullstack Basic Starter');
  });

  it('goes back to the login page when the session has ended', async () => {
    const { http, router, submitForm, whenStable } = await openPage('/profile', testUser);

    submitForm();
    http.expectOne('/api/v1/users/me').flush(null, { status: 401, statusText: 'Unauthorized' });
    await whenStable();

    expect(router.url).toBe('/login?returnUrl=%2Fprofile');
  });

  it('has a page for the addresses that do not exist', async () => {
    const { textOf } = await openPage('/missing');

    expect(textOf('h1')).toBe('This page does not exist');
  });
});

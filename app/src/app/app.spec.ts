import { openPage, testUser } from './testing';

describe('App', () => {
  it('asks for the login, then opens the requested page', async () => {
    const { http, page, router, submitForm, whenStable } = await openPage('/profile');
    expect(router.url).toBe('/login?returnUrl=%2Fprofile');
    expect(document.title).toBe('Login');

    submitForm({ email: testUser.email, password: 'Password123' });
    http.expectOne('/api/v1/auth/login?useSessionCookies=true').flush(null);
    http.expectOne('/api/v1/users/me').flush(testUser);
    await whenStable();

    expect(router.url).toBe('/profile');
    expect(document.title).toBe('Edit profile');
    expect(page.querySelectorAll('main')).toHaveLength(1);
  });

  it('keeps the signed-in users away from the login page', async () => {
    const { page, router } = await openPage('/login', testUser);

    expect(router.url).toBe('/');
    expect(page.querySelector('h1')?.textContent).toBe('Welcome, Ada!');
  });

  it('goes back to the login page when the session has ended', async () => {
    const { http, router, submitForm, whenStable } = await openPage('/profile', testUser);

    submitForm();
    http.expectOne('/api/v1/users/me').flush(null, { status: 401, statusText: 'Unauthorized' });
    await whenStable();

    expect(router.url).toBe('/login?returnUrl=%2Fprofile');
  });

  it('has a page for the addresses that do not exist', async () => {
    const { page } = await openPage('/missing');

    expect(page.querySelector('h1')?.textContent).toBe('Page not found');
  });
});

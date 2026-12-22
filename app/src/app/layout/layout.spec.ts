import { openPage, testUser } from '../testing';

describe('Layout', () => {
  it('goes to the login page after the logout', async () => {
    const { http, page, router, whenStable } = await openPage('/', testUser);

    page.querySelector<HTMLButtonElement>('header button')!.click();
    http.expectOne('/api/v1/auth/logout').flush(null);
    await whenStable();

    expect(router.url).toBe('/login');
  });

  it('keeps the user signed in when the logout fails', async () => {
    const { http, page, router, whenStable } = await openPage('/', testUser);

    page.querySelector<HTMLButtonElement>('header button')!.click();
    http
      .expectOne('/api/v1/auth/logout')
      .flush(null, { status: 500, statusText: 'Internal Server Error' });
    await whenStable();

    expect(router.url).toBe('/');
    expect(page.querySelector('.error-message')?.textContent).toContain('Logout failed');
  });
});

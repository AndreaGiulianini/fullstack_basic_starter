import { openPage, testUser } from '../testing';

describe('Header', () => {
  it('lets the guests log in and register', async () => {
    const { textOf } = await openPage('/');

    expect(textOf('nav')).toContain('Login');
    expect(textOf('nav')).toContain('Register');
  });

  it('shows who is signed in, and opens the home page after the logout', async () => {
    const { http, page, router, textOf, whenStable } = await openPage('/profile', testUser);
    expect(textOf('nav')).toContain('Ada');

    page.querySelector<HTMLButtonElement>('nav button')!.click();
    http.expectOne('/api/v1/auth/logout').flush(null);
    await whenStable();

    expect(router.url).toBe('/');
    expect(textOf('nav')).not.toContain('Ada');
  });

  it('keeps the user signed in when the logout fails', async () => {
    const { http, page, textOf, whenStable } = await openPage('/', testUser);

    page.querySelector<HTMLButtonElement>('nav button')!.click();
    http
      .expectOne('/api/v1/auth/logout')
      .flush(null, { status: 500, statusText: 'Internal Server Error' });
    await whenStable();

    expect(textOf('nav')).toContain('Ada');
    expect(textOf('app-header [role=alert]')).toBe('Something went wrong, try again');
  });

  it('leads to the login, without errors, when the session had already ended', async () => {
    const { http, page, router, textOf, whenStable } = await openPage('/', testUser);

    page.querySelector<HTMLButtonElement>('nav button')!.click();
    http.expectOne('/api/v1/auth/logout').flush(null, { status: 401, statusText: 'Unauthorized' });
    await whenStable();

    expect(router.url).toBe('/login?returnUrl=%2F');
    expect(textOf('app-header [role=alert]')).toBe('');
  });

  it('applies the theme that the user chooses, and remembers it', async () => {
    const { page } = await openPage('/');
    const select = page.querySelector<HTMLSelectElement>('[name=theme]')!;

    select.value = 'dark';
    select.dispatchEvent(new Event('change'));

    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
  });
});

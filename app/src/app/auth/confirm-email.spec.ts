import { openPage, testUser } from '../testing';

const LINK = '/confirm-email?userId=1&code=Q2ZESjg';
const EXPIRED = { status: 401, statusText: 'Unauthorized' };

describe('confirmEmail', () => {
  const openLink = async (answer: { status: number; statusText: string }, user = testUser) => {
    const context = await openPage('/', user.emailConfirmed ? undefined : user);

    context.router.navigateByUrl(LINK);
    const request = await vi.waitFor(() =>
      context.http.expectOne('/api/v1/auth/confirmEmail?userId=1&code=Q2ZESjg'),
    );
    request.flush('', answer);
    context.http.match('/api/v1/users/me').forEach((me) => me.flush(testUser));
    await context.whenStable();

    return context;
  };

  it('confirms the address with the link of the email', async () => {
    const { page, router } = await openLink(
      { status: 200, statusText: 'OK' },
      { ...testUser, emailConfirmed: false },
    );

    expect(router.url).toBe('/profile');
    expect(page.textContent).not.toContain('is not confirmed yet');
  });

  it('lets the user ask for another link when this one is no longer valid', async () => {
    const { page, router } = await openLink(EXPIRED, { ...testUser, emailConfirmed: false });

    expect(router.url).toBe('/profile?invalidLink=true');
    expect(page.textContent).toContain('The link to confirm ada@example.com is no longer valid.');
  });

  it('leads the guests to the login, and then to the profile', async () => {
    const { router } = await openLink(EXPIRED);

    expect(router.url).toBe('/login?returnUrl=%2Fprofile%3FinvalidLink%3Dtrue');
  });
});

import { openPage, testUser } from '../../testing';

describe('Login', () => {
  const login = async (details: string[]) => {
    const context = await openPage('/login');

    context.submitForm({ Email: testUser.email, Password: 'Password123' });
    for (const [index, detail] of details.entries()) {
      if (index > 0) context.submitForm();
      context.http
        .expectOne('/api/v1/auth/login?useSessionCookies=true')
        .flush({ detail }, { status: 401, statusText: 'Unauthorized' });
      await context.whenStable();
    }

    return context;
  };

  it('moves the focus to the first wrong field', async () => {
    const { page, submitForm, textOf } = await openPage('/login');

    await submitForm({ Password: 'Password123' });

    const email = page.querySelector('input[type=email]');
    expect(document.activeElement).toBe(email);
    expect(email?.getAttribute('aria-invalid')).toBe('true');
    expect(textOf('app-text-field [role=alert]')).toBe('This field is required');
  });

  it.each([
    [['Failed'], 'Wrong email or password'],
    [['Failed', 'LockedOut'], 'Too many attempts: try again in a few minutes'],
  ])('explains the answers %j of the API', async (details, message) => {
    const { textOf } = await login(details);

    expect(textOf('app-form-status [role=alert]')).toBe(message);
  });

  it.each([
    ['123 456', { twoFactorCode: '123456' }],
    ['ABCDE-12345', { twoFactorRecoveryCode: 'ABCDE-12345' }],
  ])('asks for a code after the password, and sends %s as %j', async (value, twoFactor) => {
    const { http, page, submitForm } = await login(['RequiresTwoFactor']);
    const code = page.querySelector('input[autocomplete=one-time-code]');
    expect(document.activeElement).toBe(code);
    expect(code?.getAttribute('aria-invalid')).toBe('false');

    submitForm({ 'Code of the authenticator app, or a recovery code': value });

    const request = http.expectOne('/api/v1/auth/login?useSessionCookies=true');
    expect(request.request.body).toEqual({
      email: testUser.email,
      password: 'Password123',
      ...twoFactor,
    });
  });

  it('asks another user for the password only', async () => {
    const { http, page, submitForm } = await login(['RequiresTwoFactor']);

    await submitForm({ Email: 'grace@example.com' });

    expect(page.querySelector('input[autocomplete=one-time-code]')).toBeNull();
    http.expectOne('/api/v1/auth/login?useSessionCookies=true');
  });
});

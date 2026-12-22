import { openPage } from '../../testing';

const LINK = '/reset-password?email=ada%2Btest@example.com&code=Q2ZESjg';
const PASSWORDS = { 'New password': 'Password123', 'Confirm password': 'Password123' };

describe('ResetPassword', () => {
  it('sends the email and the code of the link', async () => {
    const { http, submitForm, textOf, whenStable } = await openPage(LINK);

    submitForm(PASSWORDS);
    const request = http.expectOne('/api/v1/auth/resetPassword');
    request.flush(null);
    await whenStable();

    expect(request.request.body).toEqual({
      email: 'ada+test@example.com',
      resetCode: 'Q2ZESjg',
      newPassword: 'Password123',
    });
    expect(textOf('app-form-status [role=status]')).toBe('Your password has been changed.');
  });

  it('tells when the link has expired', async () => {
    const { http, submitForm, textOf, whenStable } = await openPage(LINK);

    submitForm(PASSWORDS);
    http
      .expectOne('/api/v1/auth/resetPassword')
      .flush(
        { errors: { InvalidToken: ['Invalid token.'] } },
        { status: 400, statusText: 'Bad Request' },
      );
    await whenStable();

    expect(textOf('app-form-status [role=alert]')).toContain('expired');
  });

  it('checks the new password with the rules of the API', async () => {
    const { page, submitForm } = await openPage(LINK);

    await submitForm({ 'New password': 'short', 'Confirm password': 'short' });

    expect([...page.querySelectorAll('app-text-field p')].map((p) => p.textContent)).toEqual([
      'At least 8 characters',
      'At least one uppercase letter',
      'At least one number',
    ]);
  });
});

import { openPage } from '../../testing';

const LINK = '/reset-password?email=ada%2Btest@example.com&code=Q2ZESjg';
const PASSWORDS = { newPassword: 'Password123', confirmPassword: 'Password123' };

describe('ResetPassword', () => {
  it('sends the email and the code of the link', async () => {
    const { http, page, submitForm, whenStable } = await openPage(LINK);

    submitForm(PASSWORDS);
    const request = http.expectOne('/api/v1/auth/resetPassword');
    request.flush(null);
    await whenStable();

    expect(request.request.body).toEqual({
      email: 'ada+test@example.com',
      resetCode: 'Q2ZESjg',
      newPassword: 'Password123',
    });
    expect(page.querySelector('.success-message')).not.toBeNull();
  });

  it('tells when the link has expired', async () => {
    const { http, page, submitForm, whenStable } = await openPage(LINK);

    submitForm(PASSWORDS);
    http
      .expectOne('/api/v1/auth/resetPassword')
      .flush(
        { errors: { InvalidToken: ['Invalid token.'] } },
        { status: 400, statusText: 'Bad Request' },
      );
    await whenStable();

    expect(page.querySelector('.error-message')?.textContent).toContain('expired');
  });

  it('has no form when the link is incomplete', async () => {
    const { page } = await openPage('/reset-password?email=ada@example.com');

    expect(page.querySelector('form')).toBeNull();
  });
});

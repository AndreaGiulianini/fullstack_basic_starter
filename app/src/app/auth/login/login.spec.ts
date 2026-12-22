import { openPage } from '../../testing';

describe('Login', () => {
  it('moves the focus to the first wrong field', async () => {
    const { page, submitForm, whenStable } = await openPage('/login');

    submitForm({ password: 'Password123' });
    await whenStable();

    const email = page.querySelector('#email');
    expect(document.activeElement).toBe(email);
    expect(email?.getAttribute('aria-invalid')).toBe('true');
    expect(page.querySelector('#email-error')?.textContent).toContain('Email is required');
  });

  it('explains why the API refuses the login, and lets the user try again', async () => {
    const { http, page, submitForm, whenStable } = await openPage('/login');
    const refuse = async (detail: string) => {
      http
        .expectOne('/api/v1/auth/login?useSessionCookies=true')
        .flush({ detail }, { status: 401, statusText: 'Unauthorized' });
      await whenStable();
    };

    submitForm({ email: 'ada@example.com', password: 'wrong' });
    await refuse('Failed');
    expect(page.querySelector('.error-message')?.textContent).toBe('Wrong email or password');

    submitForm();
    await refuse('LockedOut');
    expect(page.querySelector('.error-message')?.textContent).toContain('Too many attempts');
  });
});

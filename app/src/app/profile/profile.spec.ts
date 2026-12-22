import { openPage, testUser } from '../testing';

describe('Profile', () => {
  it('saves the profile, and removes an empty image', async () => {
    const { http, submitForm, textOf, whenStable } = await openPage('/profile', {
      ...testUser,
      image: 'https://example.com/ada.png',
    });

    submitForm({ Name: 'Ada King', 'Profile image URL': '' });
    const request = http.expectOne({ method: 'PUT', url: '/api/v1/users/me' });
    request.flush({ ...testUser, name: 'Ada King' });
    await whenStable();

    expect(request.request.body).toEqual({ name: 'Ada King', image: null });
    expect(textOf('app-form-status [role=status]')).toBe('Profile updated successfully');
    expect(textOf('nav')).toContain('Ada King');
  });

  it('sends the confirmation email again', async () => {
    const user = { ...testUser, emailConfirmed: false };
    const { http, page, textOf, whenStable } = await openPage('/profile', user);

    page.querySelector<HTMLButtonElement>('app-email-confirmation button')!.click();
    http.expectOne('/api/v1/auth/resendConfirmationEmail').flush(null);
    http.expectOne('/api/v1/users/me').flush(user);
    await whenStable();

    expect(textOf('app-email-confirmation [role=status]')).toContain('Email sent');
  });

  it('refuses a blank name', async () => {
    const { http, page, submitForm } = await openPage('/profile', testUser);

    await submitForm({ Name: ' ' });

    expect(page.textContent).toContain('This field is required');
    http.expectNone({ method: 'PUT', url: '/api/v1/users/me' });
  });
});

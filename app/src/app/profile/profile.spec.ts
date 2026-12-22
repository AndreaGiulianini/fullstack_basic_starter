import { openPage, testUser } from '../testing';

describe('Profile', () => {
  it('replaces the profile, and removes the fields left empty', async () => {
    const { http, page, submitForm, whenStable } = await openPage('/profile', testUser);

    submitForm({ name: '', image: 'https://example.com/ada.png' });
    const request = http.expectOne({ method: 'PUT', url: '/api/v1/users/me' });
    request.flush({ ...testUser, name: null, image: 'https://example.com/ada.png' });
    await whenStable();

    expect(request.request.body).toEqual({ name: null, image: 'https://example.com/ada.png' });
    expect(page.querySelector('.success-message')).not.toBeNull();
  });
});

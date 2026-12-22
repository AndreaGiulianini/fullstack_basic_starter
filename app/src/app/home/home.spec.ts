import { openPage } from '../testing';

describe('Home', () => {
  it('shows the state of the API', async () => {
    const { textOf } = await openPage('/');

    expect(textOf('app-home > [role=status]')).toBe('The API is online');
  });

  it('counts, also with the amount that the API sends back', async () => {
    const { http, page, textOf, whenStable } = await openPage('/');
    const click = (text: string) =>
      [...page.querySelectorAll('button')].find((b) => b.textContent.trim() === text)!.click();

    click('+');
    click('Increment');
    await whenStable();
    expect(textOf('.count')).toBe('3');

    click('Increment Async');
    http.expectOne('/api/v1/identity-count').flush({ amount: 10 });
    await whenStable();
    expect(textOf('.count')).toBe('13');

    click('Increment Async');
    http
      .expectOne('/api/v1/identity-count')
      .flush(null, { status: 500, statusText: 'Internal Server Error' });
    await whenStable();
    expect(textOf('.count')).toBe('13');
    expect(textOf('app-counter-panel [role=status]')).toBe('Status: Failed');
  });
});

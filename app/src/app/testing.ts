import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';
import { User } from './auth/user';

export const testUser: User = {
  id: '1',
  email: 'ada@example.com',
  emailConfirmed: true,
  name: 'Ada',
  image: null,
  createdAt: '2026-01-15T10:00:00Z',
};

/**
 * Opens a page of the application in a test: the API is `http`, which answers what the test decides
 */
export async function openPage(url: string, user?: User) {
  TestBed.configureTestingModule({
    providers: [...appConfig.providers, provideHttpClientTesting()],
  });

  // The application starts by asking who is signed in
  const http = TestBed.inject(HttpTestingController);
  http
    .expectOne('/api/v1/users/me')
    .flush(user ?? null, user ? {} : { status: 401, statusText: 'Unauthorized' });

  const fixture = TestBed.createComponent(App);
  const page: HTMLElement = fixture.nativeElement;
  const router = TestBed.inject(Router);

  /**
   * Waits until the application has nothing left to do. The API is fine when the home page asks
   */
  const whenStable = () =>
    vi.waitFor(
      () => {
        http.match('/api/health/ready').forEach((request) => request.flush('Healthy'));
        expect(fixture.isStable()).toBe(true);
      },
      { interval: 5 },
    );

  await router.navigateByUrl(url);
  await whenStable();

  return {
    http,
    page,
    router,
    whenStable,

    /**
     * The text of the first element that matches
     */
    textOf: (selector: string) => page.querySelector(selector)?.textContent.trim(),

    /**
     * Writes the values in the fields with these labels, then submits the form
     */
    async submitForm(values: Record<string, string> = {}): Promise<void> {
      for (const [text, value] of Object.entries(values)) {
        const label = [...page.querySelectorAll('label')].find((l) => l.textContent === text)!;
        const field = label.control as HTMLInputElement;
        field.value = value;
        field.dispatchEvent(new Event('input'));
      }
      page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      await fixture.whenStable();
    },
  };
}

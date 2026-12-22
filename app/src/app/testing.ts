import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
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

  const harness = await RouterTestingHarness.create(url);
  const page: HTMLElement = harness.fixture.nativeElement;

  return {
    http,
    page,
    router: TestBed.inject(Router),
    whenStable: () => harness.fixture.whenStable(),

    /**
     * Writes the values in the fields with these ids, then submits the form
     */
    submitForm(values: Record<string, string> = {}): void {
      for (const [id, value] of Object.entries(values)) {
        const field = page.querySelector<HTMLInputElement>(`#${id}`)!;
        field.value = value;
        field.dispatchEvent(new Event('input'));
      }
      page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    },
  };
}

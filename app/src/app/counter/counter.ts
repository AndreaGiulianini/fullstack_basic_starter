import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

export type CounterStatus = 'idle' | 'loading' | 'failed';

/**
 * The counter of the home page, which keeps its value while the user visits the other pages
 */
@Service()
export class Counter {
  private http = inject(HttpClient);

  private currentCount = signal(0);
  private currentStatus = signal<CounterStatus>('idle');

  readonly count = this.currentCount.asReadonly();
  readonly status = this.currentStatus.asReadonly();

  add(amount: number): void {
    this.currentCount.update((count) => count + amount);
  }

  /**
   * Adds the amount that the API sends back
   */
  addAsync(amount: number): void {
    this.currentStatus.set('loading');
    this.http.post<{ amount: number }>('/api/v1/identity-count', { amount }).subscribe({
      next: (response) => {
        this.add(response.amount);
        this.currentStatus.set('idle');
      },
      error: () => this.currentStatus.set('failed'),
    });
  }

  reset(): void {
    this.currentCount.set(0);
    this.currentStatus.set('idle');
  }
}

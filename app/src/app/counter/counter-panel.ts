import { Component, computed, inject } from '@angular/core';
import { Counter, CounterStatus } from './counter';

const STATUSES: Record<CounterStatus, string> = {
  idle: $localize`:@@counter.idle:Idle`,
  loading: $localize`:@@counter.loading:Loading`,
  failed: $localize`:@@counter.failed:Failed`,
};

@Component({
  selector: 'app-counter-panel',
  templateUrl: './counter-panel.html',
  styleUrl: './counter-panel.scss',
})
export class CounterPanel {
  protected readonly counter = inject(Counter);
  protected readonly status = computed(() => STATUSES[this.counter.status()]);
}

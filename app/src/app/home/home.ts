import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { CounterPanel } from '../counter/counter-panel';

@Component({
  selector: 'app-home',
  imports: [CounterPanel],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly health = httpResource.text(() => '/api/health/ready');
}

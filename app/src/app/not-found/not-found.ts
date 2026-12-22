import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <main class="card">
      <h1>Page not found</h1>
      <div class="links">
        <a routerLink="/">Back to home</a>
      </div>
    </main>
  `,
  styles: `
    .card {
      margin: 2rem auto;
    }
  `,
})
export class NotFound {}

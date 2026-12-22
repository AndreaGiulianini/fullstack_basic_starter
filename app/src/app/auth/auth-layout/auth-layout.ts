import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * The centered card of the pages for who is not signed in
 */
@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet],
  template: `
    <main class="card">
      <router-outlet />
    </main>
  `,
  styleUrl: './auth-layout.scss',
})
export class AuthLayout {}

import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Auth } from '../auth/auth';

/**
 * The top bar and the content of the pages for the signed-in users
 */
@Component({
  selector: 'app-layout',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout {
  private auth = inject(Auth);
  private router = inject(Router);

  protected readonly error = signal('');

  protected logout(): void {
    this.error.set('');
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => this.error.set('Logout failed, try again'),
    });
  }
}

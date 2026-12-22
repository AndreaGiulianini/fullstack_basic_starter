import { Component, inject, input } from "@angular/core";
import { RouterLink } from "@angular/router";
import { AuthService } from "@core/services/auth.service";

/**
 * The top bar of the pages for signed-in users, with a link to one other page
 */
@Component({
  selector: "app-header",
  imports: [RouterLink],
  templateUrl: "./header.component.html",
  styleUrl: "./header.component.scss",
})
export class HeaderComponent {
  private authService = inject(AuthService);

  readonly link = input.required<string>();
  readonly label = input.required<string>();

  protected logout(): void {
    this.authService.logout().subscribe();
  }
}

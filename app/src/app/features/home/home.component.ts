import { DatePipe } from "@angular/common";
import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { AuthService } from "@core/services/auth.service";
import { HeaderComponent } from "@shared/header/header.component";

@Component({
  selector: "app-home",
  imports: [DatePipe, HeaderComponent, RouterLink],
  templateUrl: "./home.component.html",
  styleUrl: "./home.component.scss",
})
export class HomeComponent {
  protected readonly user = inject(AuthService).user;
}

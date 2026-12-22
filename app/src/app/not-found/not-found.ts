import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <h1 i18n="@@notFound.title">This page does not exist</h1>
    <a routerLink="/" i18n="@@notFound.home">Back to the home page</a>
  `,
  styles: `
    :host {
      text-align: center;
    }
  `,
})
export class NotFound {}

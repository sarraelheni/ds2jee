import { Component } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { Header } from './components/header/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  title = 'ShopZone';

  constructor(public router: Router) {}

  showHeader(): boolean {
    const url = this.router.url;
    return url !== '/' && !url.includes('/register');
  }
}

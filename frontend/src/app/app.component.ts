import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <header class="app-shell">
      <nav class="nav">
        <a routerLink="/" class="brand">Accessories App</a>
        <a routerLink="/accessories" routerLinkActive="active">Accessories</a>
      </nav>
    </header>

    <main class="page">
      <router-outlet />
    </main>
  `,
  styles: [`
    .app-shell { position: sticky; top: 0; z-index: 10; background:#fff; border-bottom:1px solid #eee; }
    .nav { max-width: 1100px; margin: 0 auto; display:flex; gap:16px; align-items:center; padding:12px 16px; }
    .brand { font-weight: 700; margin-right: auto; text-decoration: none; color:#111; }
    a { color:#444; text-decoration:none; padding:6px 8px; border-radius:8px; }
    a.active, a:hover { background:#f2f2f7; }
    .page { max-width:1100px; margin: 24px auto; padding: 0 16px; }
  `]
})
export class AppComponent {}

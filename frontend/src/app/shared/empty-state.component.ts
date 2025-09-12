import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <section class="empty">
      <div class="emoji" aria-hidden="true">🗂️</div>
      <h3>{{ title || 'Nothing here yet' }}</h3>
      <p *ngIf="hint">{{ hint }}</p>
      <ng-content />
    </section>
  `,
  styles: [`
    .empty { text-align:center; padding:48px 12px; border:1px dashed #e5e7eb; border-radius:12px; background:#fafafa; }
    .emoji { font-size:42px; margin-bottom:8px; }
    h3 { margin:6px 0 4px; font-weight:700; color:#111; }
    p { margin:0; color:#6b7280; }
  `]
})
export class EmptyStateComponent {
  @Input() title?: string;
  @Input() hint?: string;
}

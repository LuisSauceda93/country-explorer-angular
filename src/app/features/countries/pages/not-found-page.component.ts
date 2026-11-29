import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-not-found-page',
  template: `
    <section class="status-panel not-found" aria-labelledby="not-found-heading">
      <p class="eyebrow">404 · Ruta no disponible</p>
      <h1 id="not-found-heading">No encontramos esta página</h1>
      <p>El enlace puede haber cambiado. Vuelve al directorio para seguir explorando.</p>
      <a class="primary-button" routerLink="/countries">Ir al directorio</a>
    </section>
  `,
  styles: `
    .not-found { margin: 4rem auto; max-width: 42rem; padding: 2.5rem; text-align: center; }
    .not-found p:not(.eyebrow) { color: var(--muted); line-height: 1.6; margin: 1rem 0 1.5rem; }
  `,
})
export class NotFoundPageComponent {}

import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

@Component({
  imports: [RouterLink, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  readonly isFavoritesContext = computed(() => {
    const [path, query = ''] = this.currentUrl().split('?');
    return path.startsWith('/countries/') && new URLSearchParams(query).get('returnTo') === 'favorites';
  });

  readonly isExploreActive = computed(() => {
    const path = this.currentUrl().split('?')[0];
    return (path === '/countries' || path.startsWith('/countries/')) && !this.isFavoritesContext();
  });

  readonly isFavoritesActive = computed(() =>
    this.currentUrl().split('?')[0] === '/favorites' || this.isFavoritesContext(),
  );
}

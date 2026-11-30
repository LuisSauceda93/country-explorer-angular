import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CountryDataService } from '../../../core/data/country-data.service';
import { FavoritesService } from '../../../core/favorites/favorites.service';
import { CountryCardComponent } from '../components/country-card.component';
import { PaginationControlsComponent } from '../components/pagination-controls.component';

@Component({
  imports: [CountryCardComponent, PaginationControlsComponent, RouterLink],
  selector: 'app-favorites-page',
  styleUrl: './favorites-page.component.scss',
  templateUrl: './favorites-page.component.html',
})
export class FavoritesPageComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly data = inject(CountryDataService);
  private readonly favorites = inject(FavoritesService);

  readonly state = this.data.dataState;
  readonly dataErrorMessage = this.data.errorMessage;
  readonly query = signal(this.route.snapshot.queryParamMap.get('q') ?? '');
  readonly page = signal(readPage(this.route.snapshot.queryParamMap.get('p')));
  readonly pageSize = 24;
  readonly countries = computed(() => {
    const codes = new Set(this.favorites.codes());
    return this.data.countries().filter((country) => codes.has(country.code));
  });
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.countries().length / this.pageSize)));
  readonly currentPage = computed(() => Math.min(this.page(), this.pageCount()));
  readonly visibleCountries = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.countries().slice(start, start + this.pageSize);
  });
  readonly pageSummary = computed(() => {
    const total = this.countries().length;
    const first = total ? (this.currentPage() - 1) * this.pageSize + 1 : 0;
    return `Mostrando ${first}–${Math.min(this.currentPage() * this.pageSize, total)} de ${total} países favoritos`;
  });

  ngOnInit(): void {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.query.set(params.get('q') ?? '');
      this.page.set(readPage(params.get('p')));
    });
    this.data.load().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (countries) => this.favorites.reconcile(countries),
      error: () => undefined,
    });
  }

  retry(): void {
    this.data.load().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (countries) => this.favorites.reconcile(countries),
      error: () => undefined,
    });
  }

  selectPage(page: number): void {
    const nextPage = Math.min(Math.max(page, 1), this.pageCount());
    this.page.set(nextPage);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { p: nextPage > 1 ? nextPage : null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

}

function readPage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

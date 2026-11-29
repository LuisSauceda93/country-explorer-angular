import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../../core/favorites/favorites.service';
import { Country } from '../../../core/data/country.model';

@Component({
  imports: [RouterLink],
  selector: 'app-country-card',
  styleUrl: './country-card.component.scss',
  templateUrl: './country-card.component.html',
})
export class CountryCardComponent {
  private readonly favorites = inject(FavoritesService);

  readonly country = input.required<Country>();
  readonly query = input('');
  readonly showFavoriteToggle = input(true);
  readonly isFavorite = computed(() => this.favorites.codes().includes(this.country().code));

  formatPopulation(value: number | null): string | null {
    return value === null ? null : new Intl.NumberFormat('es-MX').format(value);
  }

  toggleFavorite(): void {
    this.favorites.toggle(this.country().code);
  }
}

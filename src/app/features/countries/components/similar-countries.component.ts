import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SimilarCountry } from '../../../core/data/country.model';

@Component({
  imports: [RouterLink],
  selector: 'app-similar-countries',
  styleUrl: './similar-countries.component.scss',
  templateUrl: './similar-countries.component.html',
})
export class SimilarCountriesComponent {
  readonly items = input.required<readonly SimilarCountry[]>();
  readonly query = input('');
  readonly returnTo = input<'countries' | 'favorites'>('countries');
  readonly page = input(1);
  readonly region = input('Todos');
  readonly detailQueryParams = () => ({
    q: this.query().trim() || null,
    p: this.page() > 1 ? this.page() : null,
    region: this.region() === 'Todos' ? null : this.region(),
    returnTo: this.returnTo(),
  });
}

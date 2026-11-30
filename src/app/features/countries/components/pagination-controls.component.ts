import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination-controls',
  template: `
    @if (totalPages() > 1) {
      <nav class="pagination" [attr.aria-label]="label()">
        <button type="button" [disabled]="page() <= 1" (click)="pageChange.emit(page() - 1)">
          Anterior
        </button>
        <span aria-live="polite">Página {{ page() }} de {{ totalPages() }}</span>
        <button type="button" [disabled]="page() >= totalPages()" (click)="pageChange.emit(page() + 1)">
          Siguiente
        </button>
      </nav>
    }
  `,
  styleUrl: './pagination-controls.component.scss',
})
export class PaginationControlsComponent {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly label = input('Paginación');
  readonly pageChange = output<number>();
}

import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { catchError, combineLatest, debounceTime, distinctUntilChanged, map, of, startWith } from 'rxjs';

import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-product-list-page',
  standalone: true,
  imports: [NgIf, NgFor, AsyncPipe, ReactiveFormsModule, ProductCardComponent],
  templateUrl: './product-list.page.html',
  styleUrl: './product-list.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductListPage {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly toastService = inject(ToastService);

  readonly search = new FormControl<string>('', { nonNullable: true });
  readonly sort = new FormControl<'featured' | 'priceAsc' | 'priceDesc'>('featured', {
    nonNullable: true
  });

  private readonly productsState$ = this.productService.getProducts().pipe(
    map((products) => ({ state: 'loaded' as const, products })),
    startWith({ state: 'loading' as const, products: [] as Product[] }),
    catchError((err) => {
      console.error(err);
      return of({ state: 'error' as const, products: [] as Product[] });
    })
  );

  readonly vm$ = combineLatest([
    this.productsState$,
    this.search.valueChanges.pipe(startWith(this.search.value), debounceTime(150), distinctUntilChanged()),
    this.sort.valueChanges.pipe(startWith(this.sort.value), distinctUntilChanged())
  ]).pipe(
    map(([state, search, sort]) => {
      if (state.state !== 'loaded') return { ...state, filtered: state.products };

      const query = search.trim().toLowerCase();
      const filtered = query
        ? state.products.filter((p) => p.name.toLowerCase().includes(query))
        : state.products.slice();

      if (sort === 'priceAsc') filtered.sort((a, b) => a.price - b.price);
      if (sort === 'priceDesc') filtered.sort((a, b) => b.price - a.price);

      return { ...state, filtered };
    })
  );

  addToCart(product: Product): void {
    this.cartService.add(product, 1);
    this.toastService.show(`Added "${product.name}" to cart.`, 'success');
  }

  trackById(_index: number, product: Product): number {
    return product.id;
  }

  retry(): void {
    this.productService.refresh();
  }
}

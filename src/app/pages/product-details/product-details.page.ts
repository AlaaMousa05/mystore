import { AsyncPipe, CurrencyPipe, NgIf, NgOptimizedImage, NgSwitch, NgSwitchCase } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable, catchError, filter, map, of, startWith, switchMap } from 'rxjs';

import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-product-details-page',
  standalone: true,
  imports: [NgIf, NgSwitch, NgSwitchCase, AsyncPipe, RouterLink, CurrencyPipe, NgOptimizedImage, ReactiveFormsModule],
  templateUrl: './product-details.page.html',
  styleUrl: './product-details.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductDetailsPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly toastService = inject(ToastService);

  readonly adding = signal(false);

  readonly quantity = new FormControl<number>(1, {
    nonNullable: true,
    validators: [Validators.required, Validators.min(1)]
  });

  readonly vm$: Observable<{ state: 'loading' | 'loaded' | 'notFound' | 'error'; product?: Product }> =
    this.route.paramMap.pipe(
    map((p) => Number(p.get('id'))),
    filter((id) => Number.isFinite(id) && id > 0),
    switchMap((id) =>
      this.productService.getProductById(id).pipe(
        map((product) => (product ? { state: 'loaded' as const, product } : { state: 'notFound' as const })),
        startWith({ state: 'loading' as const }),
        catchError(() => of({ state: 'error' as const }))
      )
    ),
    startWith({ state: 'loading' as const })
  );

  addToCart(product: Product): void {
    if (this.adding()) return;
    if (this.quantity.invalid) {
      this.quantity.markAsTouched();
      return;
    }

    this.adding.set(true);
    this.cartService.add(product, this.quantity.value);
    this.toastService.show(`Added "${product.name}" to cart.`, 'success');
    window.setTimeout(() => this.adding.set(false), 600);
  }

  goBack(): void {
    this.router.navigateByUrl('/');
  }
}

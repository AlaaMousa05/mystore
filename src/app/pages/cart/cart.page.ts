import { AsyncPipe, CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CartItemComponent } from '../../components/cart-item/cart-item.component';
import { CartItem } from '../../models/cart-item.model';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [NgIf, NgFor, AsyncPipe, CurrencyPipe, RouterLink, CartItemComponent],
  templateUrl: './cart.page.html',
  styleUrl: './cart.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartPage {
  private readonly cartService = inject(CartService);
  private readonly toastService = inject(ToastService);

  readonly items$ = this.cartService.items$;
  readonly total$ = this.cartService.total$;

  remove(productId: number): void {
    this.cartService.remove(productId);
    this.toastService.show('Removed item from cart.', 'info');
  }

  updateQuantity(event: { productId: number; quantity: number }): void {
    this.cartService.updateQuantity(event.productId, event.quantity);
  }

  trackByProductId(_index: number, item: CartItem): number {
    return item.product.id;
  }
}

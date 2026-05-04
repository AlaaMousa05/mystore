import { AsyncPipe, CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { ToastService } from '../../services/toast.service';
import { Order } from '../../models/order.model';
import { CartItem } from '../../models/cart-item.model';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [NgIf, NgFor, AsyncPipe, CurrencyPipe, RouterLink, ReactiveFormsModule],
  templateUrl: './checkout.page.html',
  styleUrl: './checkout.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CheckoutPage {
  private readonly fb = inject(FormBuilder);
  private readonly cartService = inject(CartService);
  private readonly orderService = inject(OrderService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  readonly items$ = this.cartService.items$;
  readonly total$ = this.cartService.total$;

  readonly submitted = signal(false);
  readonly placingOrder = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    address: ['', [Validators.required]],
    paymentDetails: ['', [Validators.required, Validators.minLength(4)]]
  });

  readonly isInvalid = computed(() => this.submitted() && this.form.invalid);
  readonly canSubmit = computed(() => !this.placingOrder() && this.form.valid);

  submit(): void {
    if (this.placingOrder()) return;
    this.submitted.set(true);
    this.form.markAllAsTouched();

    const items = this.cartService.getSnapshot();
    if (items.length === 0) {
      this.toastService.show('Your cart is empty. Add items before checkout.', 'error');
      this.router.navigateByUrl('/cart');
      return;
    }

    if (this.form.invalid) return;

    const total = items.reduce((sum, item) => sum + item.quantity * item.product.price, 0);
    const order: Order = {
      id: Date.now(),
      date: new Date().toISOString(),
      items,
      total,
      customer: this.form.getRawValue()
    };

    this.placingOrder.set(true);
    this.orderService.addOrder(order);
    this.cartService.clear();
    this.toastService.show('Order placed successfully!', 'success');
    this.router.navigateByUrl('/success');
  }

  trackByProductId(_index: number, item: CartItem): number {
    return item.product.id;
  }
}

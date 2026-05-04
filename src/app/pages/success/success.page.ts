import { CurrencyPipe, DatePipe, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { OrderService } from '../../services/order.service';
import { CartItem } from '../../models/cart-item.model';

@Component({
  selector: 'app-success-page',
  standalone: true,
  imports: [NgIf, NgFor, CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './success.page.html',
  styleUrl: './success.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuccessPage {
  private readonly orderService = inject(OrderService);

  readonly order = this.orderService.getLastOrder();

  trackByProductId(_index: number, item: CartItem): number {
    return item.product.id;
  }
}

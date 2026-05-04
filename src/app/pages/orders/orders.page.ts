import { AsyncPipe, CurrencyPipe, DatePipe, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CartItem } from '../../models/cart-item.model';
import { Order } from '../../models/order.model';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-orders-page',
  standalone: true,
  imports: [NgIf, NgFor, AsyncPipe, CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './orders.page.html',
  styleUrl: './orders.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrdersPage {
  private readonly orderService = inject(OrderService);

  readonly orders$ = this.orderService.orders$;

  trackByOrderId(_index: number, order: Order): number {
    return order.id;
  }

  trackByProductId(_index: number, item: CartItem): number {
    return item.product.id;
  }
}


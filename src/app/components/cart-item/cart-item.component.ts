import { CurrencyPipe, NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { CartItem } from '../../models/cart-item.model';

@Component({
  selector: 'app-cart-item',
  standalone: true,
  imports: [RouterLink, FormsModule, CurrencyPipe, NgOptimizedImage],
  templateUrl: './cart-item.component.html',
  styleUrl: './cart-item.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartItemComponent implements OnChanges {
  @Input({ required: true }) item!: CartItem;

  @Output() remove = new EventEmitter<number>();
  @Output() quantityChange = new EventEmitter<{ productId: number; quantity: number }>();

  
  quantity = 1;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['item']) {
      this.quantity = this.item.quantity;
    }
  }

  emitQuantity(raw: number | string): void {
    const quantity = Math.floor(Number(raw));
    if (!Number.isFinite(quantity)) return;
    this.quantityChange.emit({ productId: this.item.product.id, quantity });
  }
}

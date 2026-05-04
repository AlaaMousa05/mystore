import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';

import { CartItem } from '../models/cart-item.model';
import { Product } from '../models/product.model';

const CART_STORAGE_KEY = 'mystore_cart_v1';

export interface CartLine extends CartItem {
  subtotal: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly itemsSubject = new BehaviorSubject<CartItem[]>(this.normalize(this.loadInitial()));
  readonly items$ = this.itemsSubject.asObservable();

  // Derived streams used by header/cart UI.
  readonly itemCount$ = this.items$.pipe(
    map((items) => items.reduce((sum, item) => sum + item.quantity, 0))
  );

  readonly total$ = this.items$.pipe(
    map((items) => items.reduce((sum, item) => sum + item.quantity * item.product.price, 0))
  );

  // View model for cart screens (subtotal per item).
  readonly lines$ = this.items$.pipe(
    map((items) =>
      items.map((item) => ({
        ...item,
        subtotal: item.quantity * item.product.price
      }))
    )
  );

  getSnapshot(): CartItem[] {
    return this.itemsSubject.value;
  }

  add(product: Product, quantity = 1): void {
    const safeQuantity = Math.max(1, Math.floor(quantity));
    const current = this.itemsSubject.value;
    const existing = current.find((i) => i.product.id === product.id);

    const next = existing
      ? current.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + safeQuantity } : i
        )
      : [...current, { product, quantity: safeQuantity }];

    this.setItems(next);
  }

  updateQuantity(productId: number, quantity: number): void {
    const safeQuantity = Math.floor(quantity);
    const next =
      safeQuantity <= 0
        ? this.itemsSubject.value.filter((i) => i.product.id !== productId)
        : this.itemsSubject.value.map((i) =>
            i.product.id === productId ? { ...i, quantity: safeQuantity } : i
          );

    this.setItems(next);
  }

  remove(productId: number): void {
    this.setItems(this.itemsSubject.value.filter((i) => i.product.id !== productId));
  }

  clear(): void {
    this.setItems([]);
  }

  private setItems(items: CartItem[]): void {
    const normalized = this.normalize(items);
    this.itemsSubject.next(normalized);
    this.persist(normalized);
  }

  private loadInitial(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];

      // Validate/sanitize stored data to avoid runtime surprises.
      const result: CartItem[] = [];
      for (const entry of parsed) {
        const maybe = this.toCartItem(entry);
        if (maybe) result.push(maybe);
      }
      return result;
    } catch {
      return [];
    }
  }

  private persist(items: CartItem[]): void {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
    }
  }

  private normalize(items: CartItem[]): CartItem[] {
    const byProductId = new Map<number, CartItem>();

    for (const item of items) {
      const safe = this.toCartItem(item);
      if (!safe) continue;

      const existing = byProductId.get(safe.product.id);
      byProductId.set(safe.product.id, {
        product: safe.product,
        quantity: (existing?.quantity ?? 0) + safe.quantity
      });
    }

    return [...byProductId.values()].sort((a, b) => a.product.name.localeCompare(b.product.name));
  }

  private toCartItem(raw: unknown): CartItem | null {
    if (!raw || typeof raw !== 'object') return null;

    const item = raw as { product?: unknown; quantity?: unknown };
    if (!item.product || typeof item.product !== 'object') return null;

    const p = item.product as Partial<Product>;
    const id = Number(p.id);
    const price = Number(p.price);
    const quantity = Math.floor(Number(item.quantity));

    if (!Number.isFinite(id) || id <= 0) return null;
    if (!Number.isFinite(price) || price < 0) return null;
    if (!Number.isFinite(quantity) || quantity <= 0) return null;

    const product: Product = {
      id,
      name: String(p.name ?? 'Product'),
      price,
      url: String(p.url ?? ''),
      description: String(p.description ?? '')
    };

    return { product, quantity };
  }
}

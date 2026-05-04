import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { Order } from '../models/order.model';

const LAST_ORDER_STORAGE_KEY = 'mystore_last_order_v1';
const ORDERS_STORAGE_KEY = 'mystore_orders_v1';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private orders: Order[] = this.loadOrders();
  private lastOrder: Order | null = this.loadLastOrder() ?? this.orders[0] ?? null;
  private readonly ordersSubject = new BehaviorSubject<Order[]>(this.orders);
  readonly orders$ = this.ordersSubject.asObservable();

  addOrder(order: Order): void {
    this.orders = [order, ...this.orders];
    this.lastOrder = order;
    this.persistOrders();
    this.persistLastOrder();
    this.ordersSubject.next(this.orders);
  }

  getOrders(): Order[] {
    return this.orders.slice();
  }

  clearOrders(): void {
    this.orders = [];
    this.lastOrder = null;
    try {
      localStorage.removeItem(ORDERS_STORAGE_KEY);
      localStorage.removeItem(LAST_ORDER_STORAGE_KEY);
    } catch {
    }
    this.ordersSubject.next(this.orders);
  }

  getLastOrder(): Order | null {
    return this.lastOrder;
  }

  private loadLastOrder(): Order | null {
    try {
      const raw = localStorage.getItem(LAST_ORDER_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as unknown;
      return this.toOrder(parsed) ?? this.migrateLegacyLastOrder(parsed);
    } catch {
      return null;
    }
  }

  private persistLastOrder(): void {
    try {
      if (!this.lastOrder) {
        localStorage.removeItem(LAST_ORDER_STORAGE_KEY);
        return;
      }
      localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(this.lastOrder));
    } catch {
      // Ignore.
    }
  }

  private loadOrders(): Order[] {
    try {
      const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];

      // Basic sanitization.
      const orders: Order[] = [];
      for (const entry of parsed) {
        const maybe = this.toOrder(entry);
        if (maybe) orders.push(maybe);
      }
      return orders;
    } catch {
      return [];
    }
  }

  private persistOrders(): void {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(this.orders));
    } catch {
      // Ignore.
    }
  }

  private toOrder(raw: unknown): Order | null {
    if (!raw || typeof raw !== 'object') return null;
    const o = raw as Partial<Order>;

    const id = Number(o.id);
    const total = Number(o.total);
    const date = String(o.date ?? '');
    const items = Array.isArray(o.items) ? (o.items as Order['items']) : [];

    if (!Number.isFinite(id) || id <= 0) return null;
    if (!Number.isFinite(total) || total < 0) return null;
    if (!date) return null;

    return {
      id,
      items,
      total,
      date,
      customer: o.customer
    };
  }

  // Backwards-compatible migration for older builds that stored:
  // { id: string; createdAtIso: string; customer: ...; items: ...; total: number }
  private migrateLegacyLastOrder(raw: unknown): Order | null {
    if (!raw || typeof raw !== 'object') return null;
    const legacy = raw as {
      id?: unknown;
      createdAtIso?: unknown;
      items?: unknown;
      total?: unknown;
      customer?: unknown;
    };

    const createdAtIso = typeof legacy.createdAtIso === 'string' ? legacy.createdAtIso : null;
    const total = Number(legacy.total);
    const items = Array.isArray(legacy.items) ? (legacy.items as Order['items']) : [];

    if (!createdAtIso || !Number.isFinite(total)) return null;

    // Use the timestamp (ms) as a stable numeric id.
    const id = Date.parse(createdAtIso);
    if (!Number.isFinite(id) || id <= 0) return null;

    return {
      id,
      date: createdAtIso,
      items,
      total,
      customer: legacy.customer as Order['customer']
    };
  }
}

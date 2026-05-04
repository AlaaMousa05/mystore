import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, ReplaySubject, map, share, switchMap } from 'rxjs';

import { Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);

  private readonly refreshSubject = new BehaviorSubject<void>(undefined);

  private readonly products$ = this.refreshSubject.pipe(
    switchMap(() => this.http.get<Product[]>('/data.json')),
    share({
      connector: () => new ReplaySubject<Product[]>(1),
      resetOnError: true,
      resetOnComplete: false,
      resetOnRefCountZero: true
    })
  );

  getProducts(): Observable<Product[]> {
    return this.products$;
  }

  getProductById(id: number): Observable<Product | undefined> {
    return this.products$.pipe(map((products) => products.find((p) => p.id === id)));
  }

  refresh(): void {
    this.refreshSubject.next();
  }
}

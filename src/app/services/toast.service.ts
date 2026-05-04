import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { createId } from '../utils/id';

export type ToastType = 'success' | 'info' | 'error';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly toastsSubject = new BehaviorSubject<ToastMessage[]>([]);
  readonly toasts$ = this.toastsSubject.asObservable();

  show(message: string, type: ToastType = 'info', timeoutMs = 2500): void {
    const id = createId();
    const toast: ToastMessage = { id, type, message };

    this.toastsSubject.next([...this.toastsSubject.value, toast]);

   
    window.setTimeout(() => this.dismiss(id), timeoutMs);
  }

  dismiss(id: string): void {
    this.toastsSubject.next(this.toastsSubject.value.filter((t) => t.id !== id));
  }
}

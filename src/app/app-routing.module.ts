import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { CartPage } from './pages/cart/cart.page';
import { CheckoutPage } from './pages/checkout/checkout.page';
import { ProductDetailsPage } from './pages/product-details/product-details.page';
import { ProductListPage } from './pages/product-list/product-list.page';
import { OrdersPage } from './pages/orders/orders.page';
import { SuccessPage } from './pages/success/success.page';

const routes: Routes = [
  { path: '', component: ProductListPage },
  { path: 'product/:id', component: ProductDetailsPage },
  { path: 'cart', component: CartPage },
  { path: 'checkout', component: CheckoutPage },
  { path: 'success', component: SuccessPage },
  { path: 'orders', component: OrdersPage },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      scrollPositionRestoration: 'enabled'
    })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}

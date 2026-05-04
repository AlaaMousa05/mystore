import { CartItem } from './cart-item.model';

export interface OrderCustomer {
  name: string;
  address: string;
  paymentDetails: string;
}


export interface Order {
  id: number;
  items: CartItem[];
  total: number;
  date: string;
  customer?: OrderCustomer;
}

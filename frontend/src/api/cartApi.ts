import client from './client';
import type { Cart, AddToCartRequest, UpdateCartItemRequest } from '../types';

export const cartApi = {
  getCart: () => client.get<Cart>('/cart').then((res) => res.data),

  addItem: (data: AddToCartRequest) =>
    client.post<Cart>('/cart/items', data).then((res) => res.data),

  updateItem: (itemId: number, data: UpdateCartItemRequest) =>
    client.put<Cart>(`/cart/items/${itemId}`, data).then((res) => res.data),

  removeItem: (itemId: number) =>
    client.delete(`/cart/items/${itemId}`).then((res) => res.data),

  clearCart: () => client.delete('/cart').then((res) => res.data),
};

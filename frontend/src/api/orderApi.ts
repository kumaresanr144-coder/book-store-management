import client from './client';
import type { Order, CreateOrderRequest } from '../types';

export const orderApi = {
  placeOrder: (data: CreateOrderRequest) =>
    client.post<Order>('/orders', data).then((res) => res.data),

  getOrders: () =>
    client.get<Order[]>('/orders').then((res) => res.data),

  getOrder: (id: number) =>
    client.get<Order>(`/orders/${id}`).then((res) => res.data),

  cancelOrder: (id: number) =>
    client.put<Order>(`/orders/${id}/cancel`).then((res) => res.data),
};

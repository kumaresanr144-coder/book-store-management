import client from './client';
import type { DashboardStats, Book, Order, User, AdminBookForm } from '../types';

export const adminApi = {
  getDashboard: () =>
    client.get<DashboardStats>('/admin/dashboard').then((res) => res.data),

  // Books
  createBook: (data: AdminBookForm) =>
    client.post<Book>('/admin/books', data).then((res) => res.data),

  updateBook: (id: number, data: Partial<AdminBookForm>) =>
    client.put<Book>(`/admin/books/${id}`, data).then((res) => res.data),

  deleteBook: (id: number) =>
    client.delete(`/admin/books/${id}`).then((res) => res.data),

  getBooks: (params?: { page?: number; limit?: number }) =>
    client.get<{ items: Book[]; total: number; page: number; pages: number }>(
      '/admin/books',
      { params }
    ).then((res) => res.data),

  // Orders
  getOrders: (params?: { status?: string; page?: number; limit?: number }) =>
    client.get<{ items: Order[]; total: number; page: number; pages: number }>(
      '/admin/orders',
      { params }
    ).then((res) => res.data),

  updateOrderStatus: (id: number, status: string) =>
    client.put<Order>(`/admin/orders/${id}/status`, { status }).then((res) => res.data),

  // Users
  getUsers: (params?: { page?: number; limit?: number }) =>
    client.get<{ items: User[]; total: number; page: number; pages: number }>(
      '/admin/users',
      { params }
    ).then((res) => res.data),

  updateUser: (id: number, data: Partial<User>) =>
    client.put<User>(`/admin/users/${id}`, data).then((res) => res.data),
};

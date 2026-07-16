import client from './client';
import type { Book, BookFilters, PaginatedBooks, Review } from '../types';

export const bookApi = {
  getBooks: (filters: BookFilters = {}) =>
    client.get<PaginatedBooks>('/books', { params: filters }).then((res) => res.data),

  getBook: (id: number) =>
    client.get<Book>(`/books/${id}`).then((res) => res.data),

  getCategories: () =>
    client.get<string[]>('/books/categories').then((res) => res.data),

  getReviews: (bookId: number) =>
    client.get<Review[]>(`/books/${bookId}/reviews`).then((res) => res.data),

  addReview: (bookId: number, data: { rating: number; comment: string }) =>
    client.post<Review>(`/books/${bookId}/reviews`, data).then((res) => res.data),
};

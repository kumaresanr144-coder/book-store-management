import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/adminApi';
import { bookApi } from '../../api/bookApi';
import type { AdminBookForm } from '../../types';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

const emptyForm: AdminBookForm = {
  title: '', author: '', isbn: '', description: '', price: 0,
  stock_quantity: 0, cover_image_url: '', category: '', publisher: '',
  published_date: '', page_count: 0, language: 'English',
};

export default function AdminBookFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<AdminBookForm>(emptyForm);

  const { data: book, isLoading } = useQuery({
    queryKey: ['book', id],
    queryFn: () => bookApi.getBook(Number(id)),
    enabled: isEditing,
  });

  useEffect(() => {
    if (book) {
      setForm({
        title: book.title, author: book.author, isbn: book.isbn,
        description: book.description, price: book.price,
        stock_quantity: book.stock_quantity, cover_image_url: book.cover_image_url,
        category: book.category, publisher: book.publisher,
        published_date: book.published_date, page_count: book.page_count,
        language: book.language,
      });
    }
  }, [book]);

  const mutation = useMutation({
    mutationFn: () =>
      isEditing
        ? adminApi.updateBook(Number(id), form)
        : adminApi.createBook(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      toast.success(isEditing ? 'Book updated' : 'Book created');
      navigate('/admin/books');
    },
    onError: () => toast.error('Failed to save book'),
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const numericTypes = ['price', 'stock_quantity', 'page_count'];
    setForm((prev) => ({ ...prev, [name]: numericTypes.includes(name) ? Number(value) : value }));
  };

  if (isEditing && isLoading) return <Spinner size="lg" className="min-h-[60vh]" />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{isEditing ? 'Edit Book' : 'Add New Book'}</h1>
      <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }} className="card max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Title</label><input name="title" value={form.title} onChange={handleChange} required className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Author</label><input name="author" value={form.author} onChange={handleChange} required className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">ISBN</label><input name="isbn" value={form.isbn} onChange={handleChange} required className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Category</label><input name="category" value={form.category} onChange={handleChange} required className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Publisher</label><input name="publisher" value={form.publisher} onChange={handleChange} required className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Price</label><input name="price" type="number" step="0.01" value={form.price} onChange={handleChange} required className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Stock</label><input name="stock_quantity" type="number" value={form.stock_quantity} onChange={handleChange} required className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Pages</label><input name="page_count" type="number" value={form.page_count} onChange={handleChange} required className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Language</label><input name="language" value={form.language} onChange={handleChange} required className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Published Date</label><input name="published_date" type="date" value={form.published_date} onChange={handleChange} required className="input-field" /></div>
          <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Cover Image URL</label><input name="cover_image_url" value={form.cover_image_url} onChange={handleChange} className="input-field" /></div>
          <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea name="description" value={form.description} onChange={handleChange} required rows={4} className="input-field" /></div>
        </div>
        <div className="flex items-center space-x-3 mt-6">
          <button type="submit" disabled={mutation.isPending} className="btn-primary">{mutation.isPending ? 'Saving...' : isEditing ? 'Update Book' : 'Create Book'}</button>
          <button type="button" onClick={() => navigate('/admin/books')} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
}

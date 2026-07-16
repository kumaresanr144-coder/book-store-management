import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/adminApi';
import { formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

export default function AdminBooksPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'books'],
    queryFn: () => adminApi.getBooks(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteBook(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      toast.success('Book deleted');
    },
    onError: () => toast.error('Failed to delete book'),
  });

  if (isLoading) return <Spinner size="lg" className="min-h-[60vh]" />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Books Management</h1>
        <Link to="/admin/books/new" className="btn-primary">+ Add Book</Link>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-600">Title</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-600">Author</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-600">Category</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-600">Price</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-600">Stock</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-600">Active</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.items?.map((book) => (
                <tr key={book.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium max-w-[200px] truncate">{book.title}</td>
                  <td className="py-3 px-4 text-gray-600">{book.author}</td>
                  <td className="py-3 px-4 text-gray-600">{book.category}</td>
                  <td className="py-3 px-4 text-right font-medium">{formatCurrency(book.price)}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${book.stock_quantity < 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                      {book.stock_quantity}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {book.is_active ? <span className="text-green-600">✓</span> : <span className="text-red-600">✗</span>}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Link to={`/admin/books/${book.id}/edit`} className="text-primary-600 hover:text-primary-700 font-medium text-xs">Edit</Link>
                      <button onClick={() => deleteMutation.mutate(book.id)} className="text-red-600 hover:text-red-700 font-medium text-xs">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

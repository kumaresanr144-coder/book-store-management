import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/adminApi';
import StatCard from '../../components/admin/StatCard';
import DataTable from '../../components/admin/DataTable';
import { formatCurrency } from '../../utils/helpers';
import Spinner from '../../components/common/Spinner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: adminApi.getDashboard,
  });

  if (isLoading) return <Spinner size="lg" className="min-h-[60vh]" />;
  if (!data) return <p className="text-gray-500">Failed to load dashboard</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Books" value={data.total_books} icon="📚" linkTo="/admin/books" linkLabel="Manage" colorClass="bg-blue-50 text-blue-700" />
        <StatCard title="Total Orders" value={data.total_orders} icon="📦" linkTo="/admin/orders" linkLabel="Manage" colorClass="bg-purple-50 text-purple-700" />
        <StatCard title="Total Revenue" value={formatCurrency(data.total_revenue)} icon="💰" colorClass="bg-green-50 text-green-700" />
        <StatCard title="Customers" value={data.total_customers} icon="👥" linkTo="/admin/customers" linkLabel="Manage" colorClass="bg-orange-50 text-orange-700" />
      </div>

      {/* Recent Orders */}
      <div className="card mb-8">
        <h2 className="text-lg font-semibold mb-4">Recent Orders</h2>
        {data.recent_orders.length > 0 ? (
          <DataTable orders={data.recent_orders} />
        ) : (
          <p className="text-gray-500 text-center py-8">No orders yet</p>
        )}
      </div>

      {/* Low Stock Books */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Low Stock Alert</h2>
        {data.low_stock_books.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Title</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Author</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-600">Stock</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Price</th>
                </tr>
              </thead>
              <tbody>
                {data.low_stock_books.map((book) => (
                  <tr key={book.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{book.title}</td>
                    <td className="py-3 px-4 text-gray-600">{book.author}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                        {book.stock_quantity}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-medium">{formatCurrency(book.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">All books are well stocked!</p>
        )}
      </div>
    </div>
  );
}

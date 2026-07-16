import { useQuery } from '@tanstack/react-query';
import { orderApi } from '../../api/orderApi';
import OrderCard from '../../components/orders/OrderCard';
import Spinner from '../../components/common/Spinner';
import { Link } from 'react-router-dom';

export default function OrdersPage() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: orderApi.getOrders,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">My Orders</h1>

      {isLoading ? (
        <Spinner size="lg" className="min-h-[40vh]" />
      ) : !orders || orders.length === 0 ? (
        <div className="card text-center py-12">
          <span className="text-5xl">📦</span>
          <h3 className="text-xl font-semibold text-gray-700 mt-4">No orders yet</h3>
          <p className="text-gray-500 mt-2">Start shopping to place your first order.</p>
          <Link to="/books" className="btn-primary inline-block mt-4">Browse Books</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

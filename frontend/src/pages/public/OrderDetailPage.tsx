import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderApi } from '../../api/orderApi';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderApi.getOrder(Number(id)),
    enabled: !!id,
  });

  const cancelMutation = useMutation({
    mutationFn: () => orderApi.cancelOrder(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', id] });
      toast.success('Order cancelled');
    },
    onError: () => toast.error('Failed to cancel order'),
  });

  if (isLoading) return <Spinner size="lg" className="min-h-[60vh]" />;
  if (!order) return <div className="text-center py-20"><p className="text-xl text-gray-600">Order not found</p></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/orders" className="text-primary-600 hover:text-primary-700 mb-6 inline-block font-medium">← Back to Orders</Link>

      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Order #{order.id}</h1>
            <p className="text-sm text-gray-500">Placed on {formatDate(order.created_at)}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>{order.status}</span>
        </div>

        {order.status === 'pending' && (
          <button onClick={() => cancelMutation.mutate()} disabled={cancelMutation.isPending} className="btn-danger text-sm">
            {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>

      {/* Items */}
      <div className="card mb-6">
        <h2 className="text-lg font-semibold mb-4">Items</h2>
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between py-3 border-b border-gray-100 last:border-0">
            <div>
              <Link to={`/books/${item.book_id}`} className="font-medium text-gray-900 hover:text-primary-600">{item.book_title}</Link>
              <p className="text-sm text-gray-500">{formatCurrency(item.unit_price)} × {item.quantity}</p>
            </div>
            <p className="font-semibold">{formatCurrency(item.subtotal)}</p>
          </div>
        ))}
        <div className="flex justify-between mt-4 pt-4 border-t border-gray-200">
          <span className="text-lg font-bold">Total</span>
          <span className="text-lg font-bold text-primary-600">{formatCurrency(order.total_amount)}</span>
        </div>
      </div>

      {/* Shipping */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Shipping Address</h2>
        <p className="text-gray-600">
          {order.shipping_address}<br />
          {order.shipping_city}, {order.shipping_state} {order.shipping_zip}<br />
          {order.shipping_country}
        </p>
      </div>
    </div>
  );
}

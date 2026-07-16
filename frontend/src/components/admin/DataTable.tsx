import { Link } from 'react-router-dom';
import type { Order } from '../../types';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';

interface DataTableProps {
  orders: Order[];
}

export default function DataTable({ orders }: DataTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 px-4 font-semibold text-gray-600">Order #</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-600">Customer</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-600">Date</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-600">Status</th>
            <th className="text-right py-3 px-4 font-semibold text-gray-600">Total</th>
            <th className="text-right py-3 px-4 font-semibold text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-3 px-4 font-medium">#{order.id}</td>
              <td className="py-3 px-4 text-gray-600">User #{order.user_id}</td>
              <td className="py-3 px-4 text-gray-600">{formatDate(order.created_at)}</td>
              <td className="py-3 px-4">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </td>
              <td className="py-3 px-4 text-right font-medium">{formatCurrency(order.total_amount)}</td>
              <td className="py-3 px-4 text-right">
                <Link
                  to={`/admin/orders`}
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

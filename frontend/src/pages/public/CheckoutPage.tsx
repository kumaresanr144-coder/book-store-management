import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { orderApi } from '../../api/orderApi';
import { useCart } from '../../contexts/CartContext';
import { formatCurrency } from '../../utils/helpers';
import CartSummary from '../../components/cart/CartSummary';
import toast from 'react-hot-toast';

interface ShippingForm {
  shipping_address: string;
  shipping_city: string;
  shipping_state: string;
  shipping_zip: string;
  shipping_country: string;
}

export default function CheckoutPage() {
  const { cart, refreshCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState<ShippingForm>({
    shipping_address: '',
    shipping_city: '',
    shipping_state: '',
    shipping_zip: '',
    shipping_country: '',
  });

  const placeOrderMutation = useMutation({
    mutationFn: () => orderApi.placeOrder(form),
    onSuccess: (order) => {
      refreshCart();
      toast.success('Order placed successfully!');
      navigate(`/orders/${order.id}`);
    },
    onError: () => toast.error('Failed to place order'),
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    placeOrderMutation.mutate();
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <span className="text-5xl">📦</span>
        <h2 className="text-xl font-semibold mt-4">No items to checkout</h2>
        <Link to="/books" className="btn-primary inline-block mt-4">Browse Books</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Checkout</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Shipping Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <input name="shipping_address" value={form.shipping_address} onChange={handleChange} required className="input-field" placeholder="123 Main St" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input name="shipping_city" value={form.shipping_city} onChange={handleChange} required className="input-field" placeholder="New York" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <input name="shipping_state" value={form.shipping_state} onChange={handleChange} required className="input-field" placeholder="NY" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
                  <input name="shipping_zip" value={form.shipping_zip} onChange={handleChange} required className="input-field" placeholder="10001" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                  <input name="shipping_country" value={form.shipping_country} onChange={handleChange} required className="input-field" placeholder="United States" />
                </div>
              </div>
            </div>

            <div className="card mt-6">
              <h2 className="text-lg font-semibold mb-4">Order Items</h2>
              {cart.items.map((item) => (
                <div key={item.id} className="flex justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-medium">{item.book.title}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-medium">{formatCurrency(item.book.price * item.quantity)}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <CartSummary />
            <button
              type="submit"
              disabled={placeOrderMutation.isPending}
              className="btn-primary w-full mt-4"
            >
              {placeOrderMutation.isPending ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

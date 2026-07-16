import { useCart } from '../../contexts/CartContext';
import { formatCurrency } from '../../utils/helpers';
import { useNavigate } from 'react-router-dom';

export default function CartSummary() {
  const { cart } = useCart();
  const navigate = useNavigate();

  if (!cart || cart.items.length === 0) return null;

  const subtotal = cart.items.reduce((sum, item) => sum + item.book.price * item.quantity, 0);
  const shipping = subtotal > 50 ? 0 : 4.99;
  const total = subtotal + shipping;

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Subtotal ({cart.items.reduce((s, i) => s + i.quantity, 0)} items)</span>
          <span className="font-medium">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Shipping</span>
          <span className="font-medium">{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
        </div>
        {shipping > 0 && subtotal < 50 && (
          <p className="text-xs text-primary-600">
            Add {formatCurrency(50 - subtotal)} more for free shipping!
          </p>
        )}
        <hr className="border-gray-200" />
        <div className="flex justify-between text-lg font-bold">
          <span>Total</span>
          <span className="text-primary-600">{formatCurrency(total)}</span>
        </div>
      </div>
      <button
        onClick={() => navigate('/checkout')}
        className="btn-primary w-full mt-4"
      >
        Proceed to Checkout
      </button>
    </div>
  );
}

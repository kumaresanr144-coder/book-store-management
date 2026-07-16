import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';
import CartItem from '../../components/cart/CartItem';
import CartSummary from '../../components/cart/CartSummary';
import Spinner from '../../components/common/Spinner';

export default function CartPage() {
  const { cart, isLoading } = useCart();
  const { isAuthenticated } = useAuth();

  if (isLoading) return <Spinner size="lg" className="min-h-[60vh]" />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Shopping Cart</h1>

      {!isAuthenticated ? (
        <div className="card text-center py-12">
          <span className="text-5xl">🔒</span>
          <h3 className="text-xl font-semibold text-gray-700 mt-4">Please log in to view your cart</h3>
          <Link to="/login" className="btn-primary inline-block mt-4">Login</Link>
        </div>
      ) : !cart || cart.items.length === 0 ? (
        <div className="card text-center py-12">
          <span className="text-5xl">🛒</span>
          <h3 className="text-xl font-semibold text-gray-700 mt-4">Your cart is empty</h3>
          <p className="text-gray-500 mt-2">Looks like you haven't added any books yet.</p>
          <Link to="/books" className="btn-primary inline-block mt-4">Browse Books</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="card">
              {cart.items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>
          </div>
          <div>
            <CartSummary />
          </div>
        </div>
      )}
    </div>
  );
}

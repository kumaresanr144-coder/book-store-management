import { useCart } from '../../contexts/CartContext';
import { formatCurrency } from '../../utils/helpers';
import type { CartItem as CartItemType } from '../../types';

interface CartItemProps {
  item: CartItemType;
}

export default function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeFromCart } = useCart();

  return (
    <div className="flex items-center gap-4 py-4 border-b border-gray-200">
      <div className="w-20 h-28 bg-gradient-to-br from-primary-100 to-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
        {item.book.cover_image_url ? (
          <img src={item.book.cover_image_url} alt={item.book.title} className="w-full h-full object-cover rounded-lg" />
        ) : (
          <span className="text-2xl">📖</span>
        )}
      </div>
      <div className="flex-grow min-w-0">
        <h4 className="font-semibold text-gray-900 truncate">{item.book.title}</h4>
        <p className="text-sm text-gray-500">{item.book.author}</p>
        <p className="text-primary-600 font-medium mt-1">{formatCurrency(item.book.price)}</p>
      </div>
      <div className="flex items-center space-x-2">
        <button
          onClick={() => updateQuantity(item.id, item.quantity - 1)}
          disabled={item.quantity <= 1}
          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
        >
          −
        </button>
        <span className="w-8 text-center font-medium">{item.quantity}</span>
        <button
          onClick={() => updateQuantity(item.id, item.quantity + 1)}
          disabled={item.quantity >= item.book.stock_quantity}
          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
        >
          +
        </button>
      </div>
      <div className="text-right flex-shrink-0 w-24">
        <p className="font-semibold text-gray-900">{formatCurrency(item.book.price * item.quantity)}</p>
        <button onClick={() => removeFromCart(item.id)} className="text-red-500 text-sm hover:text-red-700 mt-1">
          Remove
        </button>
      </div>
    </div>
  );
}

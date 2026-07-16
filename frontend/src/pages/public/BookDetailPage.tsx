import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookApi } from '../../api/bookApi';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency } from '../../utils/helpers';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState(1);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  const { data: book, isLoading } = useQuery({
    queryKey: ['book', id],
    queryFn: () => bookApi.getBook(Number(id)),
    enabled: !!id,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', id],
    queryFn: () => bookApi.getReviews(Number(id)),
    enabled: !!id,
  });

  const addReviewMutation = useMutation({
    mutationFn: () => bookApi.addReview(Number(id), { rating: reviewRating, comment: reviewText }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', id] });
      setReviewText('');
      setReviewRating(5);
      toast.success('Review added!');
    },
    onError: () => toast.error('Failed to add review'),
  });

  const handleAddToCart = async () => {
    try {
      await addToCart({ book_id: Number(id), quantity });
      toast.success('Added to cart!');
    } catch {
      toast.error('Failed to add to cart');
    }
  };

  if (isLoading) return <Spinner size="lg" className="min-h-[60vh]" />;
  if (!book) return <div className="text-center py-20"><p className="text-xl text-gray-600">Book not found</p></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(-1)} className="text-primary-600 hover:text-primary-700 mb-6 font-medium">
        ← Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Book Cover */}
        <div className="aspect-[2/3] max-w-md bg-gradient-to-br from-primary-100 to-primary-50 rounded-xl flex items-center justify-center">
          {book.cover_image_url ? (
            <img src={book.cover_image_url} alt={book.title} className="w-full h-full object-cover rounded-xl" />
          ) : (
            <span className="text-8xl">📖</span>
          )}
        </div>

        {/* Book Info */}
        <div>
          <span className="text-sm font-medium text-primary-600 bg-primary-50 px-3 py-1 rounded-full">{book.category}</span>
          <h1 className="text-3xl font-bold text-gray-900 mt-3">{book.title}</h1>
          <p className="text-lg text-gray-600 mt-1">by {book.author}</p>

          <div className="flex items-center space-x-1 mt-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <span key={star} className={`text-lg ${star <= (reviews.reduce((s, r) => s + r.rating, 0) / (reviews.length || 1)) ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
            ))}
            <span className="text-sm text-gray-500 ml-2">({reviews.length} reviews)</span>
          </div>

          <p className="text-4xl font-bold text-primary-600 mt-4">{formatCurrency(book.price)}</p>

          <p className={`mt-2 font-medium ${book.stock_quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {book.stock_quantity > 0 ? `In Stock (${book.stock_quantity} available)` : 'Out of Stock'}
          </p>

          {book.stock_quantity > 0 && (
            <div className="mt-6 flex items-center space-x-4">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 hover:bg-gray-100">−</button>
                <span className="px-4 py-2 font-medium">{quantity}</span>
                <button onClick={() => setQuantity(Math.min(book.stock_quantity, quantity + 1))} className="px-3 py-2 hover:bg-gray-100">+</button>
              </div>
              <button onClick={handleAddToCart} className="btn-primary flex-1">
                Add to Cart
              </button>
            </div>
          )}

          {/* Details */}
          <div className="mt-8 space-y-3 text-sm">
            <div className="flex"><span className="font-semibold w-28 text-gray-600">ISBN:</span><span>{book.isbn}</span></div>
            <div className="flex"><span className="font-semibold w-28 text-gray-600">Publisher:</span><span>{book.publisher}</span></div>
            <div className="flex"><span className="font-semibold w-28 text-gray-600">Published:</span><span>{book.published_date}</span></div>
            <div className="flex"><span className="font-semibold w-28 text-gray-600">Pages:</span><span>{book.page_count}</span></div>
            <div className="flex"><span className="font-semibold w-28 text-gray-600">Language:</span><span>{book.language}</span></div>
          </div>

          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            <p className="text-gray-600 leading-relaxed">{book.description}</p>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12 border-t border-gray-200 pt-8">
        <h2 className="text-2xl font-bold mb-6">Customer Reviews ({reviews.length})</h2>

        {isAuthenticated && (
          <div className="card mb-8">
            <h3 className="font-semibold mb-3">Write a Review</h3>
            <div className="flex items-center space-x-1 mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} onClick={() => setReviewRating(star)} className={`text-2xl ${star <= reviewRating ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>
              ))}
            </div>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share your thoughts about this book..."
              className="input-field mb-3"
              rows={3}
            />
            <button onClick={() => addReviewMutation.mutate()} disabled={!reviewText.trim() || addReviewMutation.isPending} className="btn-primary">
              {addReviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        )}

        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="card">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-sm font-bold text-primary-700">
                    {review.user_name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <span className="font-medium">{review.user_name || 'Anonymous'}</span>
                </div>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <span key={s} className={`text-sm ${s <= review.rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
                  ))}
                </div>
              </div>
              <p className="text-gray-600 text-sm">{review.comment}</p>
            </div>
          ))}
          {reviews.length === 0 && <p className="text-gray-500 text-center py-8">No reviews yet. Be the first!</p>}
        </div>
      </div>
    </div>
  );
}

import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';

export default function Layout() {
  const { isAuthenticated, user, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl">📚</span>
              <span className="text-xl font-bold text-primary-600">BookHaven</span>
            </Link>

            {/* Nav Links */}
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/books" className="text-gray-600 hover:text-primary-600 font-medium transition-colors">
                Browse Books
              </Link>
              <Link to="/cart" className="relative text-gray-600 hover:text-primary-600 transition-colors">
                <span className="text-xl">🛒</span>
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-3 bg-primary-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>
              {isAuthenticated ? (
                <>
                  <Link to="/orders" className="text-gray-600 hover:text-primary-600 font-medium transition-colors">
                    My Orders
                  </Link>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-gray-500">
                      Hi, {user?.first_name}
                    </span>
                    {isAdmin && (
                      <Link to="/admin" className="btn-primary text-sm">
                        Admin
                      </Link>
                    )}
                    <button onClick={handleLogout} className="btn-secondary text-sm">
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center space-x-3">
                  <Link to="/login" className="text-gray-600 hover:text-primary-600 font-medium">
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary text-sm">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">BookHaven</h3>
              <p className="text-sm">
                Your one-stop destination for discovering and purchasing books across all genres.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/books" className="hover:text-white transition-colors">Browse Books</Link></li>
                <li><Link to="/cart" className="hover:text-white transition-colors">Shopping Cart</Link></li>
                <li><Link to="/orders" className="hover:text-white transition-colors">My Orders</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">Contact</h3>
              <ul className="space-y-2 text-sm">
                <li>support@bookhaven.com</li>
                <li>1-800-BOOKS-01</li>
                <li>123 Book Street, Literary Lane</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm">
            &copy; {new Date().getFullYear()} BookHaven. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

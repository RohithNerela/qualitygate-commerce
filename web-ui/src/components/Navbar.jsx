import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar" data-testid="navbar">
      <Link to="/" className="navbar-brand" data-testid="navbar-brand">
        QualityGate Commerce
      </Link>

      <div className="navbar-nav">
        {isAuthenticated ? (
          <>
            <Link
              to="/orders"
              className={`nav-link ${isActive('/orders') ? 'active' : ''}`}
              data-testid="nav-orders"
            >
              My Orders
            </Link>
            <Link
              to="/orders/new"
              className={`nav-link ${isActive('/orders/new') ? 'active' : ''}`}
              data-testid="nav-create-order"
            >
              Create Order
            </Link>
            <div className="user-info">
              <span className="user-name" data-testid="user-name">
                {user?.name}
              </span>
              <button
                onClick={logout}
                className="btn btn-outline btn-sm"
                data-testid="logout-button"
              >
                Logout
              </button>
            </div>
          </>
        ) : (
          <Link
            to="/login"
            className={`nav-link ${isActive('/login') ? 'active' : ''}`}
            data-testid="nav-login"
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;

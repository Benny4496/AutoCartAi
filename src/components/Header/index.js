import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { connect } from 'react-redux';
import { removeProduct } from '../../services/cart/actions';
import { formatPrice, getDisplayCurrency } from '../../services/util';

const Header = ({ cartCount, cartProducts, cartTotal, removeProduct }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const [displayCurrency, setDisplayCurrency] = useState(getDisplayCurrency());

  const handleCurrencyChange = e => {
    const val = e.target.value;
    try {
      localStorage.setItem('displayCurrency', val);
    } catch (err) {
      /* ignore */
    }
    setDisplayCurrency(val);
    // reload to ensure all components reflect new currency formatting
    window.location.reload();
  };
  const [showCart, setShowCart] = useState(false);
  const cartRef = useRef();

  useEffect(() => {
    const handleClickOutside = e => {
      if (cartRef.current && !cartRef.current.contains(e.target)) {
        setShowCart(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!showCart) return;
    const onKey = e => {
      if (e.key === 'Escape') setShowCart(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showCart]);

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">AiPoweredShoppingCart</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item"><Link className="nav-link" to="/">Home</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/">Shop</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/about">About</Link></li>
          </ul>

            <div className="d-flex align-items-center">
              <select className="form-select form-select-sm me-2" style={{ width: 90 }} value={displayCurrency} onChange={handleCurrencyChange} aria-label="Select currency">
                <option value="USD">USD</option>
                <option value="INR">INR</option>
                <option value="BRL">BRL</option>
              </select>
            <div className="me-3 position-relative" ref={cartRef}>
              <button type="button" className="btn btn-outline-primary position-relative" aria-label="Cart" onClick={() => setShowCart(!showCart)}>
                🛒
                <span className="badge bg-danger position-absolute" style={{ top: '-8px', right: '-10px' }}>{cartCount}</span>
              </button>

              {showCart && (
                <div className="card shadow" style={{ width: 350, position: 'absolute', right: 0, zIndex: 2000 }}>
                  <div className="card-body p-2">
                    <h6 className="card-title">Cart</h6>
                    <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                      {cartProducts && cartProducts.length ? (
                        cartProducts.map(p => (
                          <div className="d-flex align-items-center mb-2" key={p.id}>
                            <img src={require(`../../static/products/${p.sku}_2.jpg`)} alt={p.title} style={{ width: 56, height: 56, objectFit: 'cover', marginRight: 8 }} />
                            <div className="flex-grow-1">
                              <div className="small">{p.title}</div>
                              <div className="text-muted small">Qty: {p.quantity} • {p.currencyFormat} {formatPrice(p.price, p.currencyId)}</div>
                            </div>
                            <button className="btn btn-sm btn-outline-danger ms-2" onClick={() => removeProduct(p)} aria-label={`Remove ${p.title}`}>Remove</button>
                          </div>
                        ))
                      ) : (
                        <div className="text-center text-muted">Your cart is empty</div>
                      )}
                    </div>
                    <div className="dropdown-divider my-2" />
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <div className="small text-muted">Subtotal</div>
                        <div className="fw-bold">{cartTotal && cartTotal.currencyFormat} {formatPrice((cartTotal && cartTotal.totalPrice) || 0, (cartTotal && cartTotal.currencyId) || 'USD')}</div>
                      </div>
                      <div className="d-flex flex-column">
                        <button type="button" className="btn btn-primary btn-sm mb-1" onClick={() => {
                          setShowCart(false);
                          if (!user) {
                            navigate('/login', { state: { from: '/address', message: 'Please login to continue to checkout' } });
                            return;
                          }
                          navigate('/address');
                        }}>Checkout</button>
                        <Link to="/" className="btn btn-outline-secondary btn-sm" onClick={() => setShowCart(false)}>View Shop</Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div>
              {user ? (
                <button className="btn btn-outline-secondary" onClick={() => { localStorage.removeItem('user'); window.location.href = '/'; }} aria-label="Logout">Logout</button>
              ) : (
                <button className="btn btn-outline-secondary" onClick={() => { window.location.href = '/login'; }} aria-label="Login">Login</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

const mapState = state => ({
  cartCount: (state && state.total && state.total.data && state.total.data.productQuantity) || 0,
  cartProducts: (state && state.cart && state.cart.products) || [],
  cartTotal: (state && state.total && state.total.data) || { productQuantity: 0, totalPrice: 0, currencyFormat: '$', currencyId: 'USD' }
});

export default connect(mapState, { removeProduct })(Header);

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loadCart } from '../../services/cart/actions';
import { updateCart } from '../../services/total/actions';

const OrderSuccess = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    // Apply pending order: decrement stock and clear purchased items from cart
    try {
      const pending = JSON.parse(localStorage.getItem('pendingOrder') || '[]');
      if (pending && pending.length) {
        const products = JSON.parse(localStorage.getItem('products') || '[]');
        const updatedProducts = products.map(p => {
          const inCart = pending.find(cp => cp.id === p.id);
          if (inCart) {
            return { ...p, stock: Math.max(0, (p.stock || 0) - inCart.quantity) };
          }
          return p;
        });
        localStorage.setItem('products', JSON.stringify(updatedProducts));

        // clear purchased items from persisted cart state AND update Redux
        const state = JSON.parse(localStorage.getItem('state') || '{}');
        let newCart = [];
        if (state && state.cart && Array.isArray(state.cart.products)) {
          newCart = state.cart.products.filter(cp => !pending.find(p => p.id === cp.id));
        }

        // update Redux store so UI updates immediately
        try {
          // dispatch may not be available in some test harnesses
          dispatch(loadCart(newCart));
          dispatch(updateCart(newCart));
        } catch (e) {
          // ignore
        }

        // persist the new cart/total in localStorage to keep persistence in sync
        const newState = {
          cart: { products: newCart },
          total: { productQuantity: 0, installments: 0, totalPrice: 0, currencyId: 'USD', currencyFormat: '$' }
        };
        localStorage.setItem('state', JSON.stringify(newState));

        // remove the pending marker
        localStorage.removeItem('pendingOrder');
      }
    } catch (err) {
      // ignore storage errors
    }

    // After showing success briefly, navigate user back to shop
    const t = setTimeout(() => navigate('/'), 1800);
    return () => clearTimeout(t);
  }, [navigate, dispatch]);

  return (
    <div className="order-success container text-center my-5">
      <h2>Order Successful</h2>
      <p>Your order has been placed successfully.</p>
      <div style={{ marginTop: 16 }}>
        <a href="/">Continue Shopping</a>
      </div>
    </div>
  );
};

export default OrderSuccess;

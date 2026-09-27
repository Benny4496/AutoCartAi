import React, { Component } from 'react';
import PropTypes from 'prop-types';

import { connect } from 'react-redux';
import { loadCart, removeProduct } from '../../services/cart/actions';
import { updateCart } from '../../services/total/actions';
import CartProduct from './CartProduct';
import { formatPrice } from '../../services/util';

import './style.scss';

class FloatCart extends Component {
  static propTypes = {
    loadCart: PropTypes.func.isRequired,
    updateCart: PropTypes.func.isRequired,
    cartProducts: PropTypes.array.isRequired,
    newProduct: PropTypes.object,
    removeProduct: PropTypes.func,
    productToRemove: PropTypes.object
  };

  state = {
    isOpen: false
  };

  componentWillReceiveProps(nextProps) {
    if (nextProps.newProduct !== this.props.newProduct) {
      this.addProduct(nextProps.newProduct);
    }

    if (nextProps.productToRemove !== this.props.productToRemove) {
      this.removeProduct(nextProps.productToRemove);
    }
  }

  openFloatCart = () => {
    this.setState({ isOpen: true });
  };

  closeFloatCart = () => {
    this.setState({ isOpen: false });
  };

  addProduct = product => {
    const { cartProducts, updateCart } = this.props;
    let productAlreadyInCart = false;

    // Prevent adding beyond stock
    const productStock = product.stock || 0;
    cartProducts.forEach(cp => {
      if (cp.id === product.id) {
        cp.quantity += product.quantity;
        productAlreadyInCart = true;
      }
    });

    const existing = cartProducts.find(cp => cp.id === product.id);
    const willHave = existing ? existing.quantity + product.quantity : product.quantity;
    if (willHave > productStock) {
      // prevent adding beyond stock; show a warning in console (UI message handled elsewhere)
      console.warn('No Stock Available');
      return;
    }

    if (!productAlreadyInCart) {
      cartProducts.push(product);
    }

    updateCart(cartProducts);
    this.openFloatCart();
  };

  increaseQuantity = product => {
    const { cartProducts, updateCart } = this.props;
    const p = cartProducts.find(cp => cp.id === product.id);
    if (!p) return;
    const productStock = product.stock || 0;
    if (p.quantity + 1 > productStock) {
      console.warn(`Only ${productStock} items available.`);
      return;
    }
    p.quantity = p.quantity + 1;
    updateCart(cartProducts);
  };

  decreaseQuantity = product => {
    const { cartProducts, updateCart } = this.props;
    const pIndex = cartProducts.findIndex(cp => cp.id === product.id);
    if (pIndex === -1) return;
    const p = cartProducts[pIndex];
    if (p.quantity - 1 <= 0) {
      // remove item when quantity would become 0
      cartProducts.splice(pIndex, 1);
    } else {
      p.quantity = p.quantity - 1;
    }
    updateCart(cartProducts);
  };

  removeProduct = product => {
    const { cartProducts, updateCart } = this.props;

    const index = cartProducts.findIndex(p => p.id === product.id);
    if (index >= 0) {
      cartProducts.splice(index, 1);
      updateCart(cartProducts);
    }
  };

  proceedToCheckout = () => {
    const cartTotal = this.props.cartTotal || {
      productQuantity: 0,
      totalPrice: 0,
      currencyFormat: '$',
      currencyId: 'USD',
      installments: 0
    };

    if (!cartTotal.productQuantity) {
      // nothing to do when cart empty
      console.warn('Add some product in the cart!');
      return;
    }

    // require login before navigating to checkout
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) {
      // redirect to login; Address route will require login too
      window.location.href = '/login';
      return;
    }

    // navigate to address/checkout page
    window.location.href = '/address';
  };

  render() {
    const {
      cartTotal = {
        productQuantity: 0,
        totalPrice: 0,
        currencyFormat: '$',
        currencyId: 'USD',
        installments: 0
      },
      cartProducts,
      removeProduct
    } = this.props;

    const hideQuantity = typeof window !== 'undefined' && window.location && window.location.pathname === '/address';

    const products = cartProducts.map(p => {
      return (
        <CartProduct
          product={p}
          removeProduct={removeProduct}
          increaseQuantity={this.increaseQuantity}
          decreaseQuantity={this.decreaseQuantity}
          key={p.id}
        />
      );
    });

    let classes = ['float-cart'];

    if (!!this.state.isOpen) {
      classes.push('float-cart--open');
    }

    return (
      <div className={classes.join(' ')}>
        {/* If cart open, show close (x) button */}
        {this.state.isOpen && (
          <div
            onClick={() => this.closeFloatCart()}
            className="float-cart__close-btn"
          >
            X
          </div>
        )}

        {/* If cart is closed, show bag with quantity of product and open cart action */}
        {!this.state.isOpen && (
          <span
            onClick={() => this.openFloatCart()}
            className="bag bag--float-cart-closed"
          >
            {!hideQuantity && <span className="bag__quantity">{cartTotal.productQuantity}</span>}
          </span>
        )}

        <div className="float-cart__content">
          <div className="float-cart__header">
            <span className="bag">
              {!hideQuantity && <span className="bag__quantity">{cartTotal.productQuantity}</span>}
            </span>
            <span className="header-title">Cart</span>
          </div>

          <div className="float-cart__shelf-container">
            {products}
            {!products.length && (
              <p className="shelf-empty">
                Add some products in the cart <br />
                :)
              </p>
            )}
          </div>

          <div className="float-cart__footer">
            <div className="sub">SUBTOTAL</div>
            <div className="sub-price">
              <p className="sub-price__val">
                {`${cartTotal.currencyFormat} ${formatPrice(
                  cartTotal.totalPrice,
                  cartTotal.currencyId
                )}`}
              </p>
              <small className="sub-price__installment">
                {!!cartTotal.installments && (
                  <span>
                    {`OR UP TO ${cartTotal.installments} x ${
                      cartTotal.currencyFormat
                    } ${formatPrice(
                      cartTotal.totalPrice / cartTotal.installments,
                      cartTotal.currencyId
                    )}`}
                  </span>
                )}
              </small>
            </div>
            <div onClick={() => this.proceedToCheckout()} className="buy-btn">
              Checkout
            </div>
          </div>
        </div>
      </div>
    );
  }
}

const mapStateToProps = state => ({
  cartProducts: state.cart.products,
  newProduct: state.cart.productToAdd,
  productToRemove: state.cart.productToRemove,
  cartTotal: state.total.data
});

export default connect(
  mapStateToProps,
  { loadCart, updateCart, removeProduct }
)(FloatCart);

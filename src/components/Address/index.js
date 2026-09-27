import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { connect } from 'react-redux';
import { formatPrice } from '../../services/util';

const Address = ({ cartProducts, cartTotal }) => {
  const [addresses, setAddresses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postal: '', country: '' });
  const [showModal, setShowModal] = useState(false);
  const [validation, setValidation] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    const storedRaw = JSON.parse(localStorage.getItem('addresses') || '[]');
    const stored = Array.isArray(storedRaw)
      ? storedRaw.map(a => ({ ...a, id: String(a.id) }))
      : [];
    setAddresses(stored);
    if (stored.length) {
      setSelected(String(stored[0].id));
    }
    // prevent unauthenticated access to this page
    if (!user) {
      navigate('/login', { state: { from: '/address', message: 'Please login to continue to checkout' } });
    }
  }, [navigate, user]);

  useEffect(() => {
    // debug: show addresses/selection in console during development
    try {
      // eslint-disable-next-line no-console
      console.debug('Address: addresses=', addresses, 'selected=', selected);
    } catch (e) {}
  }, [addresses, selected]);

  const handleSelect = id => {
    try {
      // eslint-disable-next-line no-console
      console.debug('Address select requested id=', id, 'type=', typeof id);
    } catch (e) {}
    setSelected(String(id));
  };

  const saveAddress = () => {
    // basic validation
    if (!form.fullName || !form.line1 || !form.city || !form.postal) {
      setValidation('Please fill required fields (Full Name, Address Line 1, City, Postal Code).');
      return;
    }

    const updated = [...addresses, { id: String(Date.now()), ...form }];
    setAddresses(updated);
    try { localStorage.setItem('addresses', JSON.stringify(updated)); } catch (e) {}
    setForm({ fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postal: '', country: '' });
    setShowModal(false);
    setValidation('');
  };

  const continueCheckout = () => {
    if (!user) {
      navigate('/login', { state: { from: '/address', message: 'Please login to continue to checkout' } });
      return;
    }
    setValidation('');
    if (!selected) {
      setValidation('Please select a delivery address.');
      return;
    }

    if (!cartProducts || cartProducts.length === 0) {
      setValidation('Cart is empty. Add products before continuing.');
      return;
    }

    // Re-check stock before proceeding
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const insufficient = cartProducts.find(cp => {
      const p = products.find(pp => pp.id === cp.id) || {};
      const available = typeof p.stock === 'number' ? p.stock : 5;
      return cp.quantity > available;
    });

    if (insufficient) {
      const p = products.find(pp => pp.id === insufficient.id) || {};
      setValidation(`Only ${p.stock || 0} items available for ${insufficient.title}.`);
      return;
    }

    // Save pending order and navigate to success page. Inventory will be
    // decreased only after the order is confirmed on the OrderSuccess page.
    try { localStorage.setItem('pendingOrder', JSON.stringify(cartProducts)); } catch (e) {}
    navigate('/order-success');
  };

  return (
    <div className="container my-4">
      <div className="row">
        <div className="col-lg-8">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2>Delivery Address</h2>
            <div>
              <button className="btn btn-outline-primary me-2" onClick={() => setShowModal(true)}>+ Add New Address</button>
            </div>
          </div>

          {validation && <div className="alert alert-danger">{validation}</div>}

          <div className="row">
            {addresses && addresses.length ? (
              addresses.map(a => {
                return (
                  <div className="col-md-6 mb-3" key={a.id}>
                    <div
                      className={`card ${selected === String(a.id) ? 'border-primary shadow-sm' : ''}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelect(a.id)}
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleSelect(a.id); } }}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="card-body d-flex">
                        <div className="form-check me-3" style={{ minWidth: 28 }}>
                          <input
                            className="form-check-input"
                            type="radio"
                            name="address"
                            id={`addr-${a.id}`}
                            checked={selected === String(a.id)}
                            onChange={() => handleSelect(a.id)}
                          />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div className="d-flex justify-content-between">
                            <h5 className="card-title mb-1">{a.fullName}</h5>
                            {selected === String(a.id) && <span className="badge bg-primary align-self-start">Selected</span>}
                          </div>
                          <p className="card-text mb-1">{a.line1}</p>
                          {a.line2 && <p className="card-text mb-1">{a.line2}</p>}
                          <p className="card-text small text-muted">{a.city}{a.state ? `, ${a.state}` : ''} {a.postal}</p>
                          {a.phone && <p className="card-text small">Phone: {a.phone}</p>}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-12">
                <div className="alert alert-info">No addresses saved. Add a new address to continue.</div>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <h5 className="card-title">Order Summary</h5>
              <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                {cartProducts && cartProducts.length ? cartProducts.map(p => (
                  <div className="d-flex justify-content-between align-items-center mb-2" key={p.id}>
                    <div>
                      <div className="small">{p.title}</div>
                      <div className="small text-muted">Qty: {p.quantity}</div>
                    </div>
                    <div className="text-end">
                      <div>{p.currencyFormat} {formatPrice(p.price * p.quantity, p.currencyId)}</div>
                    </div>
                  </div>
                )) : <div className="text-muted">Cart is empty</div>}
              </div>
              <hr />
              <div className="d-flex justify-content-between">
                <div className="small text-muted">Subtotal</div>
                <div className="fw-bold">{cartTotal && cartTotal.currencyFormat} {formatPrice((cartTotal && cartTotal.totalPrice) || 0, (cartTotal && cartTotal.currencyId) || 'USD')}</div>
              </div>
              <div className="d-grid mt-3">
                <button className="btn btn-primary" onClick={continueCheckout}>Continue</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for Add Address (simple react modal using bootstrap classes) */}
      {showModal && (
        <div className="modal d-block" tabIndex="-1" role="dialog">
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add New Address</h5>
                <button type="button" className="btn-close" aria-label="Close" onClick={() => { setShowModal(false); setValidation(''); }} />
              </div>
              <div className="modal-body">
                <div className="mb-2">
                  <label className="form-label">Full Name *</label>
                  <input className="form-control" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
                </div>
                <div className="mb-2">
                  <label className="form-label">Phone</label>
                  <input className="form-control" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="mb-2">
                  <label className="form-label">Address Line 1 *</label>
                  <input className="form-control" value={form.line1} onChange={e => setForm({ ...form, line1: e.target.value })} />
                </div>
                <div className="mb-2">
                  <label className="form-label">Address Line 2</label>
                  <input className="form-control" value={form.line2} onChange={e => setForm({ ...form, line2: e.target.value })} />
                </div>
                <div className="row">
                  <div className="col-md-6 mb-2">
                    <label className="form-label">City *</label>
                    <input className="form-control" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
                  </div>
                  <div className="col-md-6 mb-2">
                    <label className="form-label">State</label>
                    <input className="form-control" value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} />
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-6 mb-2">
                    <label className="form-label">Postal Code *</label>
                    <input className="form-control" value={form.postal} onChange={e => setForm({ ...form, postal: e.target.value })} />
                  </div>
                  <div className="col-md-6 mb-2">
                    <label className="form-label">Country</label>
                    <input className="form-control" value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
                  </div>
                </div>
                {validation && <div className="alert alert-danger mt-2">{validation}</div>}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="button" className="btn btn-primary" onClick={saveAddress}>Save Address</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const mapState = state => ({ cartProducts: state.cart.products, cartTotal: state.total.data });

export default connect(mapState)(Address);

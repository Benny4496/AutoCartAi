import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const location = useLocation();
  const [errors, setErrors] = useState({});
  const infoMessage = (location && location.state && location.state.message) || '';
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const modalFirstRef = React.useRef(null);
  const modalCloseRef = React.useRef(null);
  const navigate = useNavigate();

  const validateEmail = value => {
    if (!value) return 'Email is required';
    // simple email regex
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(value) ? '' : 'Enter a valid email address';
  };

  const validatePassword = value => {
    if (!value) return 'Password is required';
    if (value.length < 8) return 'Password must be at least 8 characters';
    // require uppercase, lowercase, number and special char
    const rules = [/[A-Z]/, /[a-z]/, /[0-9]/, /[^A-Za-z0-9]/];
    const failed = rules.find(r => !r.test(value));
    return failed ? 'Password must include uppercase, lowercase, number and special character' : '';
  };

  const handleSubmit = e => {
    e.preventDefault();
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    const newErrors = {};
    if (eErr) newErrors.email = eErr;
    if (pErr) newErrors.password = pErr;
    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    // authenticate (simple hardcoded check)
    if (email === 'user@cart.com' && password === 'Test@1234') {
      localStorage.setItem('user', JSON.stringify({ email }));
      // redirect to requested location from router state
      const redirect = (location && location.state && location.state.from) || '/';
      navigate(redirect);
    } else {
      setErrors({ general: 'Invalid email or password' });
    }
  };

  const handleResetSubmit = e => {
    e.preventDefault();
    const eErr = validateEmail(resetEmail);
    if (eErr) {
      setResetMessage(eErr);
      return;
    }
    // simulate sending reset
    try {
      const requests = JSON.parse(localStorage.getItem('passwordResetRequests') || '[]');
      requests.push({ email: resetEmail, requestedAt: Date.now() });
      localStorage.setItem('passwordResetRequests', JSON.stringify(requests));
    } catch (err) {
      // ignore storage errors
    }
    setResetMessage('If an account exists for that email, a password reset link has been sent.');
  };

  return (
    <div className="container">
      <div className="row justify-content-center mt-5">
        <div className="col-12 col-sm-10 col-md-8 col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h4 className="card-title mb-3">Login</h4>
              {infoMessage && <div className="alert alert-info">{infoMessage}</div>}
              {errors.general && <div className="alert alert-danger">{errors.general}</div>}
              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    value={email}
                    onChange={e => { setEmail(e.target.value); setErrors(prev => ({ ...prev, email: '' })); }}
                    aria-describedby="emailHelp"
                  />
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>

                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                    value={password}
                    onChange={e => { setPassword(e.target.value); setErrors(prev => ({ ...prev, password: '' })); }}
                  />
                  {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                </div>

                <div className="d-flex justify-content-between align-items-center">
                  <button type="submit" className="btn btn-primary">Login</button>
                  <button type="button" className="btn btn-link" onClick={() => { setShowReset(true); setResetEmail(''); setResetMessage(''); }}>Forgot password?</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {showReset && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 3000 }} role="dialog" aria-modal="true" onKeyDown={e => { if (e.key === 'Escape') setShowReset(false); }}>
          <div className="d-flex align-items-center justify-content-center h-100">
            <div className="card" style={{ width: '100%', maxWidth: 480 }}>
              <div className="card-body">
                <h5 className="card-title">Reset Password</h5>
                {resetMessage && <div className="alert alert-info">{resetMessage}</div>}
                <form onSubmit={handleResetSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input ref={modalFirstRef} type="email" className="form-control" value={resetEmail} onChange={e => { setResetEmail(e.target.value); setResetMessage(''); }} onKeyDown={e => { if (e.key === 'Enter') handleResetSubmit(e); }} />
                  </div>
                    {/* focus management for modal: move focus to first input when opened */}
                    {showReset && modalFirstRef.current && modalFirstRef.current.focus()}
                  <div className="d-flex justify-content-end">
                    <button ref={modalCloseRef} type="button" className="btn btn-secondary me-2" onClick={() => setShowReset(false)}>Close</button>
                    <button type="submit" className="btn btn-primary">Send Reset</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;

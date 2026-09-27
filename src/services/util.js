// Simple currency conversion + formatting utilities
export const EXCHANGE_RATES = {
  // base rates: 1 USD = X
  USD: 1,
  INR: 82.5,
  BRL: 5.0
};

export const getDisplayCurrency = () => {
  // read target currency from localStorage (set 'INR' to display INR)
  try {
    return localStorage.getItem('displayCurrency') || 'USD';
  } catch (e) {
    return 'USD';
  }
};

export const convertAmount = (amount, from = 'USD', to = 'USD') => {
  if (!amount) return 0;
  if (from === to) return amount;
  const fromRate = EXCHANGE_RATES[from] || 1;
  const toRate = EXCHANGE_RATES[to] || 1;
  // convert amount from 'from' to USD, then to 'to'
  const inUSD = amount / fromRate;
  return inUSD * toRate;
};

export const formatPrice = (x, currency) => {
  const displayCurrency = getDisplayCurrency();
  let amount = x;

  if (displayCurrency && displayCurrency !== currency) {
    amount = convertAmount(x, currency, displayCurrency);
  }

  switch (displayCurrency) {
    case 'BRL':
      return amount.toFixed(2).replace('.', ',');
    case 'INR':
      // Indian numbering formatting not required here; keep two decimals
      return amount.toFixed(2);
    default:
      return amount.toFixed(2);
  }
};

export const productsAPI =
  'https://react-shopping-cart-67954.firebaseio.com/products.json';
// export const productsAPI = "http://localhost:8001/api/products";

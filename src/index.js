import React from 'react';
import { createRoot } from 'react-dom/client';

import App from './components/App';
import Root from './Root';

import './index.scss';

const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <Root>
    <App />
  </Root>
);

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Shelf from '../Shelf';
import Filter from '../Shelf/Filter';
import FloatCart from '../FloatCart';
import Login from '../Login';
import Address from '../Address';
import OrderSuccess from '../OrderSuccess';
import Header from '../Header';
import About from '../About';

const App = () => (
  <BrowserRouter>
    <Header />
    <main>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Filter />
              <Shelf />
            </>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/about" element={<About />} />
        <Route path="/address" element={<Address />} />
        <Route path="/order-success" element={<OrderSuccess />} />
      </Routes>
    </main>
    <FloatCart />
  </BrowserRouter>
);

export default App;

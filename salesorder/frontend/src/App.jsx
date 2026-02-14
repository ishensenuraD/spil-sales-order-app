import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import OrderList from './components/OrderList';
import OrderForm from './components/OrderForm';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<OrderList />} />
          <Route path="/order" element={<OrderForm />} />
          <Route path="/order/:id" element={<OrderForm />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Boilerplate from './components/Boilerplate';
import Home from './listings/Home';
import Index from './listings/Index';
import Show from './listings/Show';
import New from './listings/New';
import Update from './listings/Update';
import Wishlist from './listings/Wishlist';
import MyBookings from './bookings/MyBookings';
import Login from './authentication/Login';
import Register from './authentication/Register';
import Error from './Error';
import './css/style.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route element={<Boilerplate />}>
            <Route path="/" element={<Home />} />
            <Route path="/listings" element={<Index />} />
            <Route path="/listings/new" element={<New />} />
            <Route path="/listings/:id" element={<Show />} />
            <Route path="/listings/:id/edit" element={<Update />} />
            <Route
              path="/wishlist"
              element={<h1 style={{ marginTop: "100px" }}>WISHLIST ROUTE WORKS</h1>}
            />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/my-trips" element={<MyBookings />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/logout" element={<Navigate to="/listings" replace />} />
            <Route path="*" element={<Error message="page not found" />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

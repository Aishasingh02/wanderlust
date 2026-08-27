import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import Flash from './Flash';

const Boilerplate = () => {
  return (
    <div className="page-wrapper">
      <Navbar />
      <Flash />
      <main className="main-content container">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Boilerplate;

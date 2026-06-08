import React from 'react';
import Navbar from './Navbar';
import { Outlet } from 'react-router-dom';

const Layout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] font-sans">
      <Navbar />
      <main className="flex-grow flex flex-col w-full max-w-7xl mx-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;

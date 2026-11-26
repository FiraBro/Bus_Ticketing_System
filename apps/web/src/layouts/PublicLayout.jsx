import React from 'react';
import { Outlet } from 'react-router-dom';
import { PublicNavbar, PublicFooter } from '../components/layout/Navbar';
import { Toasts } from '../components/ui/Toasts';

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
      <PublicNavbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
      <PublicFooter />
      <Toasts />
    </div>
  );
}

import React from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from '../cart/CartDrawer';
import { Chatbot } from '../ui/Chatbot';
import { Toaster } from 'sonner';

const RootLayout: React.FC = () => (
  <>
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          borderRadius: '12px',
          fontFamily: 'Inter, sans-serif',
          fontSize: '14px',
        },
      }}
      richColors
    />
    <Navbar />
    <main className="min-h-screen">
      <Outlet />
    </main>
    <Footer />
    <CartDrawer />
    <Chatbot />
    <ScrollRestoration />
  </>
);

export default RootLayout;

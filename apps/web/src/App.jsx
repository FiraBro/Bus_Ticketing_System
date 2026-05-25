import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppRoutes } from './routes/AppRoutes';
import { Toasts } from './components/ui/Toasts';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <div className="min-h-screen bg-gray-50 font-sans">
          <AppRoutes />
          <Toasts />
        </div>
      </AppProvider>
    </BrowserRouter>
  );
}

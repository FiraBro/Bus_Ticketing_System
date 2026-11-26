import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Providers } from './app/providers';
import { AppRouter } from './app/router';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <Providers>
        <AppRouter />
      </Providers>
    </BrowserRouter>
  );
}

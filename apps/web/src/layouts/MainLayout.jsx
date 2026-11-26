import React from "react";
import { Outlet } from "react-router-dom";
import { Navbar } from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

export function MainLayout() {
  return (
    <>
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-6">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

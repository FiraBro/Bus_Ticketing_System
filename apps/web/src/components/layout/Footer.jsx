// src/components/layout/Footer.jsx

import {
  Bus,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

import { FaFacebookF, FaInstagram, FaTwitter } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300 mt-20">
      {/* Top Section */}
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Bus className="text-blue-500" size={28} />

            <h2 className="text-2xl font-bold text-white">RouteRider</h2>
          </div>

          <p className="text-sm leading-6 text-gray-400">
            Book bus tickets with comfort, speed, and reliability. Travel
            smarter with RouteRider.
          </p>

          {/* Social Icons */}
          <div className="flex items-center gap-4 mt-5">
            <button className="w-9 h-9 rounded-full bg-gray-900 hover:bg-blue-600 flex items-center justify-center transition duration-300">
              <FaFacebookF size={14} />
            </button>

            <button className="w-9 h-9 rounded-full bg-gray-900 hover:bg-pink-600 flex items-center justify-center transition duration-300">
              <FaInstagram size={16} />
            </button>

            <button className="w-9 h-9 rounded-full bg-gray-900 hover:bg-sky-500 flex items-center justify-center transition duration-300">
              <FaTwitter size={16} />
            </button>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-white font-semibold text-lg mb-4">Quick Links</h3>

          <ul className="space-y-3 text-sm">
            <li>
              <a href="#" className="hover:text-white transition">
                Search Buses
              </a>
            </li>

            <li>
              <a href="#" className="hover:text-white transition">
                My Bookings
              </a>
            </li>

            <li>
              <a href="#" className="hover:text-white transition">
                Popular Routes
              </a>
            </li>

            <li>
              <a href="#" className="hover:text-white transition">
                Offers & Discounts
              </a>
            </li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h3 className="text-white font-semibold text-lg mb-4">Support</h3>

          <ul className="space-y-3 text-sm">
            <li>
              <a href="#" className="hover:text-white transition">
                Help Center
              </a>
            </li>

            <li>
              <a href="#" className="hover:text-white transition">
                Cancellation Policy
              </a>
            </li>

            <li>
              <a href="#" className="hover:text-white transition">
                Terms & Conditions
              </a>
            </li>

            <li>
              <a href="#" className="hover:text-white transition">
                Privacy Policy
              </a>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-white font-semibold text-lg mb-4">Contact</h3>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-blue-500 mt-0.5" />

              <p className="text-gray-400">Mumbai, Maharashtra, India</p>
            </div>

            <div className="flex items-center gap-3">
              <Phone size={18} className="text-blue-500" />

              <p className="text-gray-400">+91 98765 43210</p>
            </div>

            <div className="flex items-center gap-3">
              <Mail size={18} className="text-blue-500" />

              <p className="text-gray-400">support@routerider.com</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} RouteRider. All rights reserved.
          </p>

          <div className="flex items-center gap-6 text-sm text-gray-500">
            <a href="#" className="hover:text-white transition">
              Terms
            </a>

            <a href="#" className="hover:text-white transition">
              Privacy
            </a>

            <a href="#" className="hover:text-white transition">
              Cookies
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

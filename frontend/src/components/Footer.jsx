import React from 'react';
import { Link } from 'react-router-dom';
import { Scissors, MapPin, ShieldCheck, Clock, Award } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-stone-200 text-stone-600 text-sm">
      {/* Top Highlights Banner */}
      <div className="border-b border-stone-100 bg-stone-50 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          
          <div className="flex items-center justify-center md:justify-start gap-4">
            <div className="p-3.5 rounded-2xl bg-champagne-100 text-champagne-800 border border-champagne-200 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900 text-base">Verified Luxury Salons</h4>
              <p className="text-xs text-stone-500 mt-0.5">100% authentic ratings, hygiene certified</p>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start gap-4">
            <div className="p-3.5 rounded-2xl bg-champagne-100 text-champagne-800 border border-champagne-200 shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900 text-base">Zero Wait-Time Guarantee</h4>
              <p className="text-xs text-stone-500 mt-0.5">Real-time live time-slots & instant booking</p>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start gap-4">
            <div className="p-3.5 rounded-2xl bg-champagne-100 text-champagne-800 border border-champagne-200 shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900 text-base">Celebrity Stylists</h4>
              <p className="text-xs text-stone-500 mt-0.5">Top-rated hair artists & certified aesthetic experts</p>
            </div>
          </div>

        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Brand Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-stone-900 to-stone-950 text-amber-400 flex items-center justify-center font-bold border border-stone-800">
              <Scissors className="w-5 h-5 text-amber-400 stroke-[2.2]" />
            </div>
            <span className="text-xl font-bold font-display text-stone-900">
              Luxe<span className="text-amber-600">Salon</span>
            </span>
          </div>
          <p className="text-xs text-stone-500 leading-relaxed">
            South India's premier online salon discovery & booking platform. Book appointments at top salons in Chennai, Coimbatore, and Bangalore.
          </p>
        </div>

        {/* Popular Locations */}
        <div>
          <h4 className="font-bold text-stone-900 uppercase text-xs tracking-wider mb-4">
            Popular Cities 
          </h4>
          <ul className="space-y-2.5 text-xs text-stone-600">
            <li>
              <Link to="/explore?city=Chennai" className="hover:text-champagne-700 transition flex items-center gap-1.5 font-medium">
                <MapPin className="w-3.5 h-3.5 text-champagne-600" /> Salons in Chennai (Nungambakkam, T.Nagar)
              </Link>
            </li>
            <li>
              <Link to="/explore?city=Coimbatore" className="hover:text-champagne-700 transition flex items-center gap-1.5 font-medium">
                <MapPin className="w-3.5 h-3.5 text-champagne-600" /> Salons in Coimbatore (Race Course)
              </Link>
            </li>
            <li>
              <Link to="/explore?city=Bangalore" className="hover:text-champagne-700 transition flex items-center gap-1.5 font-medium">
                <MapPin className="w-3.5 h-3.5 text-champagne-600" /> Salons in Bangalore (Indiranagar)
              </Link>
            </li>
          </ul>
        </div>

        {/* Popular Categories */}
        <div>
          <h4 className="font-bold text-stone-900 uppercase text-xs tracking-wider mb-4">
            Popular Services
          </h4>
          <ul className="space-y-2.5 text-xs text-stone-600 font-medium">
            <li><Link to="/explore?category=Haircut" className="hover:text-champagne-700 transition">Signature Haircut & Styling</Link></li>
            <li><Link to="/explore?category=Spa+%26+Massage" className="hover:text-champagne-700 transition">Scalp Detox & Full Body Massage</Link></li>
            <li><Link to="/explore?category=Facial+%26+Skin" className="hover:text-champagne-700 transition">Hydra Glow & Radiance Facials</Link></li>
            <li><Link to="/explore?category=Hair+Styling+%26+Color" className="hover:text-champagne-700 transition">Royal Keratin & Balayage</Link></li>
            <li><Link to="/explore?category=Beard+%26+Shave" className="hover:text-champagne-700 transition">Executive Beard Sculpting</Link></li>
          </ul>
        </div>

        {/* Salon Owner CTA */}
        <div>
          <h4 className="font-bold text-stone-900 uppercase text-xs tracking-wider mb-4">
            For Salon Owners
          </h4>
          <p className="text-xs text-stone-500 mb-4 leading-relaxed">
            Automate customer appointments, manage stylists, and prevent double-bookings with our platform.
          </p>
          <Link
            to="/register?role=SALON_OWNER"
            className="inline-block w-full text-center px-4 py-2.5 rounded-full bg-stone-900 text-white hover:bg-stone-800 font-bold text-xs transition shadow-soft-sm"
          >
            Partner with Us / List Salon
          </Link>
        </div>

      </div>

      {/* Copyright */}
      <div className="border-t border-stone-200 py-6 text-center text-xs text-stone-400">
        &copy; {new Date().getFullYear()} LuxeSalon Platform. All rights reserved.
      </div>
    </footer>
  );
}

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { 
  Search, 
  MapPin, 
  Sparkles, 
  Star, 
  Clock, 
  ShieldCheck, 
  Scissors, 
  Flame, 
  ArrowRight,
  CheckCircle,
  Award,
  ChevronRight
} from 'lucide-react';

const CATEGORIES = [
  { name: 'Haircut', label: 'Haircut & Styling', icon: '✂️', desc: 'Precision cuts & blow-dry' },
  { name: 'Spa & Massage', label: 'Spa & Massage', icon: '💆', desc: 'Scalp detox & body therapy' },
  { name: 'Facial & Skin', label: 'Facials & Skincare', icon: '✨', desc: 'Hydra glow & peel rituals' },
  { name: 'Hair Styling & Color', label: 'Keratin & Balayage', icon: '🎨', desc: 'Silk infusion & coloring' },
  { name: 'Beard & Shave', label: 'Beard Grooming', icon: '🪒', desc: 'Sculpting & hot towel shave' },
  { name: 'Nails & Pedicure', label: 'Nails & Pedicure', icon: '💅', desc: 'Gel art & spa pedicures' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [searchCity, setSearchCity] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [salons, setSalons] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [salonsRes, metaRes] = await Promise.all([
          api.get('/salons'),
          api.get('/salons/meta')
        ]);
        if (salonsRes.data.success) setSalons(salonsRes.data.salons);
        if (metaRes.data.success) setCities(metaRes.data.cities);
      } catch (err) {
        console.error('Landing page load error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCity && searchCity !== 'All') params.set('city', searchCity);
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    navigate(`/explore?${params.toString()}`);
  };

  return (
    <div className="space-y-24 pb-20">
      
      {/* 1. HERO SECTION (Airbnb / Fresha Style) */}
      <section className="relative pt-12 pb-16 bg-gradient-to-b from-[#faf9f6] via-[#f5f3ec] to-[#faf9f6] border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-champagne-100 border border-champagne-300 text-champagne-800 text-xs font-bold uppercase tracking-wider mb-6 shadow-soft-sm">
            <Sparkles className="w-3.5 h-3.5 text-champagne-600" />
            Zero Waiting Time • Guaranteed Real-Time Slots
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight font-display text-stone-950 max-w-4xl mx-auto leading-[1.15]">
            Book Top <span className="text-champagne-600 underline decoration-champagne-300 underline-offset-8">Salons & Spas</span> in South India
          </h1>

          <p className="mt-6 text-base sm:text-lg text-stone-600 max-w-2xl mx-auto leading-relaxed">
            Discover verified celebrity stylists, precision haircuts, organic facials, and therapeutic massages in Chennai, Coimbatore, and Bangalore.
          </p>

          {/* Floating Search Capsule */}
          <form 
            onSubmit={handleSearchSubmit} 
            className="mt-10 max-w-3xl mx-auto bg-white p-2.5 rounded-full shadow-soft-lg border border-stone-200/80 flex flex-col sm:flex-row gap-2"
          >
            {/* City Segment */}
            <div className="flex items-center gap-3 px-5 py-3 rounded-full hover:bg-stone-50 sm:w-1/3 transition text-left cursor-pointer">
              <MapPin className="w-5 h-5 text-champagne-600 shrink-0" />
              <div className="w-full">
                <label className="block text-[10px] uppercase font-bold text-stone-400">Location</label>
                <select
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  className="w-full bg-transparent text-xs font-bold text-stone-800 focus:outline-none cursor-pointer"
                >
                  <option value="All">All Locations</option>
                  {cities.map(c => (
                    <option key={c.city} value={c.city}>
                      {c.city} ({c.count})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Keyword Search Segment */}
            <div className="flex items-center gap-3 px-5 py-3 rounded-full hover:bg-stone-50 flex-1 transition text-left">
              <Search className="w-5 h-5 text-stone-400 shrink-0" />
              <div className="w-full">
                <label className="block text-[10px] uppercase font-bold text-stone-400">Service / Salon</label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Haircut, Keratin, Hydra Facial, Spa..."
                  className="w-full bg-transparent text-xs font-bold text-stone-800 placeholder:text-stone-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="luxury-btn-primary px-8 py-4 rounded-full font-bold text-xs shadow-soft-sm flex items-center justify-center gap-2 self-stretch sm:self-center"
            >
              <Search className="w-4 h-4" />
              Search Slots
            </button>
          </form>

          {/* Quick Filter Tags */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs text-stone-600">
            <span className="font-semibold text-stone-400">Trending Treatments:</span>
            {['Signature Haircut', 'Hydra Facial', 'Deep Tissue Spa', 'Royal Keratin', 'Beard Lineup'].map(tag => (
              <button
                key={tag}
                type="button"
                onClick={() => navigate(`/explore?search=${encodeURIComponent(tag)}`)}
                className="px-3 py-1 rounded-full bg-white border border-stone-200 text-stone-700 font-semibold hover:border-champagne-500 hover:text-champagne-700 transition shadow-soft-sm"
              >
                {tag}
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* 2. CATEGORIES GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="text-xs uppercase tracking-widest text-champagne-700 font-bold">Curated Services</div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-display mt-0.5">
              Explore by Treatment
            </h2>
          </div>
          <Link to="/explore" className="text-xs font-bold text-champagne-700 hover:text-champagne-800 flex items-center gap-1">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map(cat => (
            <div
              key={cat.name}
              onClick={() => navigate(`/explore?category=${encodeURIComponent(cat.name)}`)}
              className="luxury-card p-5 rounded-3xl cursor-pointer text-center flex flex-col items-center justify-center group"
            >
              <div className="w-14 h-14 rounded-2xl bg-stone-100 flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform">
                {cat.icon}
              </div>
              <h3 className="font-bold text-sm text-stone-900 group-hover:text-champagne-700 transition">
                {cat.label}
              </h3>
              <span className="text-[11px] text-stone-400 mt-1 line-clamp-1">{cat.desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. FEATURED SALONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="text-xs uppercase tracking-widest text-champagne-700 font-bold flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
              Verified & Top-Rated
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-display mt-0.5">
              Featured Luxury Salons
            </h2>
          </div>
          <Link to="/explore" className="text-xs font-bold text-champagne-700 hover:text-champagne-800 flex items-center gap-1">
            Browse All ({salons.length}) <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-stone-400">Loading salons...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {salons.map(salon => (
              <div
                key={salon.id}
                className="luxury-card rounded-3xl overflow-hidden flex flex-col justify-between"
              >
                {/* Banner Image */}
                <div className="relative h-52 overflow-hidden bg-stone-100">
                  <img
                    src={salon.banner_image || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&auto=format&fit=crop&q=80'}
                    alt={salon.name}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md shadow-soft-sm text-xs font-bold text-stone-900 flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {salon.rating} <span className="text-stone-400 font-normal">({salon.review_count})</span>
                  </div>
                  <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-stone-900/80 backdrop-blur-md text-xs font-bold text-white flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-champagne-400" />
                    {salon.city}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-lg text-stone-900 line-clamp-1">{salon.name}</h3>
                    <p className="text-xs text-stone-500 mt-1 line-clamp-2">{salon.tagline || salon.description}</p>
                    
                    <div className="flex items-center gap-4 mt-4 text-xs text-stone-600 font-medium">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-stone-400" />
                        {salon.open_time} - {salon.close_time}
                      </div>
                      <div className="flex items-center gap-1">
                        <Scissors className="w-3.5 h-3.5 text-stone-400" />
                        {salon.services_count || 5} Services
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-stone-400 block uppercase font-bold">Starting from</span>
                      <span className="text-lg font-extrabold text-stone-900">₹{salon.starting_price || 400}</span>
                    </div>
                    <Link
                      to={`/salon/${salon.id}`}
                      className="luxury-btn-primary px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-soft-sm"
                    >
                      Book Slot
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. WHY LUXESALON */}
      <section className="bg-stone-100/60 border-y border-stone-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="text-xs uppercase tracking-widest text-champagne-700 font-bold">Platform Advantage</div>
            <h2 className="text-3xl font-extrabold text-stone-900 font-display mt-1">
              Why Customers & Salons Love LuxeSalon
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-white border border-stone-200/80 shadow-soft-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-champagne-100 text-champagne-800 flex items-center justify-center font-bold">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-stone-900">Double-Booking Prevention</h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                Our concurrency lock ensures two customers can never accidentally book the same stylist slot simultaneously.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white border border-stone-200/80 shadow-soft-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-stone-900">Real-Time Stylist Rosters</h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                Pick your preferred senior stylist, view their working hours and experience rating, and reserve exact duration slots.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white border border-stone-200/80 shadow-soft-sm space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-stone-900">Zero Wait-Time Arrival</h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                Skip the salon waiting lounge. Walk right in at your booked appointment time and enjoy VIP pampering.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SALON PARTNER CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-stone-900 via-stone-850 to-stone-900 text-white p-8 sm:p-12 flex flex-col sm:flex-row items-center justify-between gap-8 shadow-soft-lg">
          <div className="max-w-xl space-y-3 text-center sm:text-left">
            <div className="text-xs uppercase tracking-widest text-champagne-400 font-bold">
              Own a Salon in Tamil Nadu / South India?
            </div>
            <h2 className="text-3xl font-extrabold font-display">
              List Your Salon & Automate Appointments
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              Join leading salon chains and independent studios. Manage services, stylists, shifts, and bookings with our dedicated Owner Dashboard.
            </p>
          </div>

          <Link
            to="/register?role=SALON_OWNER"
            className="gold-btn px-8 py-4 rounded-full font-bold text-xs shadow-soft-md flex items-center gap-2 shrink-0"
          >
            List Your Salon Now
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

    </div>
  );
}

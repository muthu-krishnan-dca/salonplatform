import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { 
  Search, 
  MapPin, 
  Star, 
  Clock, 
  Scissors, 
  ArrowRight,
  X
} from 'lucide-react';

const CATEGORIES = [
  'All',
  'Haircut',
  'Spa & Massage',
  'Facial & Skin',
  'Hair Styling & Color',
  'Beard & Shave',
  'Nails & Pedicure'
];

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [salons, setSalons] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [selectedCity, setSelectedCity] = useState(searchParams.get('city') || 'All');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');

  // Fetch Cities and Categories Metadata
  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const res = await api.get('/salons/meta');
        if (res.data.success) {
          setCities(res.data.cities);
        }
      } catch (err) {
        console.error('Meta load error', err);
      }
    };
    fetchMeta();
  }, []);

  // Fetch Salons on filter change
  useEffect(() => {
    const fetchSalons = async () => {
      setLoading(true);
      try {
        const params = {};
        if (selectedCity && selectedCity !== 'All') params.city = selectedCity;
        if (selectedCategory && selectedCategory !== 'All') params.category = selectedCategory;
        if (searchQuery.trim()) params.search = searchQuery.trim();
        if (minRating) params.minRating = minRating;

        const res = await api.get('/salons', { params });
        if (res.data.success) {
          setSalons(res.data.salons);
        }
      } catch (err) {
        console.error('Salons fetch error', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSalons();

    // Update URL params
    const newParams = new URLSearchParams();
    if (selectedCity !== 'All') newParams.set('city', selectedCity);
    if (selectedCategory !== 'All') newParams.set('category', selectedCategory);
    if (searchQuery.trim()) newParams.set('search', searchQuery.trim());
    if (minRating) newParams.set('minRating', minRating);
    setSearchParams(newParams);

  }, [selectedCity, selectedCategory, searchQuery, minRating]);

  const clearFilters = () => {
    setSelectedCity('All');
    setSelectedCategory('All');
    setSearchQuery('');
    setMinRating('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="space-y-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-champagne-700 font-bold">Discover & Book</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 font-display mt-0.5">
            Explore Salons & Spas
          </h1>
          <p className="text-xs sm:text-sm text-stone-500">
            Browse verified luxury salons in Tamil Nadu & South India. Check live stylist availability.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-3 rounded-3xl shadow-soft-sm border border-stone-200 flex flex-col md:flex-row gap-3">
          
          {/* Keyword Search */}
          <div className="flex-1 flex items-center gap-2 px-4 py-2.5 bg-stone-50 rounded-2xl border border-stone-200">
            <Search className="w-4 h-4 text-stone-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search salon name, haircut, facial..."
              className="w-full bg-transparent text-xs font-semibold text-stone-900 placeholder:text-stone-400 focus:outline-none"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-stone-400 hover:text-stone-600">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* City Selector */}
          <div className="flex items-center gap-2 px-4 py-2.5 bg-stone-50 rounded-2xl border border-stone-200 md:w-56">
            <MapPin className="w-4 h-4 text-champagne-600 shrink-0" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-stone-900 focus:outline-none cursor-pointer"
            >
              <option value="All">All Cities</option>
              {cities.map(c => (
                <option key={c.city} value={c.city}>
                  {c.city} ({c.count})
                </option>
              ))}
            </select>
          </div>

          {/* Rating Filter */}
          <div className="flex items-center gap-2 px-4 py-2.5 bg-stone-50 rounded-2xl border border-stone-200 md:w-48">
            <Star className="w-4 h-4 text-amber-500 shrink-0" />
            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-stone-900 focus:outline-none cursor-pointer"
            >
              <option value="">Any Rating</option>
              <option value="4.8">4.8+ Stars</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4.0">4.0+ Stars</option>
            </select>
          </div>

          {(selectedCity !== 'All' || selectedCategory !== 'All' || searchQuery || minRating) && (
            <button
              onClick={clearFilters}
              className="px-5 py-2.5 rounded-2xl bg-stone-100 text-xs font-bold text-stone-700 hover:bg-stone-200 transition flex items-center justify-center gap-1.5"
            >
              <X className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {CATEGORIES.map(cat => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 transition ${
                  isSelected
                    ? 'bg-stone-900 text-white shadow-soft-sm'
                    : 'bg-white text-stone-700 border border-stone-200 hover:border-champagne-400'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Salons Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs text-stone-500 font-medium">
            Showing <span className="text-stone-900 font-bold">{salons.length}</span> verified salons
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-stone-400">
            <div className="w-8 h-8 border-2 border-stone-900 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            Finding available salons...
          </div>
        ) : salons.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-3xl border border-stone-200 p-8 space-y-3">
            <Scissors className="w-10 h-10 text-stone-300 mx-auto" />
            <h3 className="text-lg font-bold text-stone-900">No salons match your search</h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              Try adjusting your location filter or search keywords to explore more options.
            </p>
            <button
              onClick={clearFilters}
              className="luxury-btn-primary px-5 py-2.5 rounded-full text-xs font-bold mt-2"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {salons.map(salon => (
              <div
                key={salon.id}
                className="luxury-card rounded-3xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Banner */}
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
                  <div className="p-6">
                    <h3 className="font-bold text-lg text-stone-900 line-clamp-1">{salon.name}</h3>
                    <p className="text-xs text-stone-500 mt-1 line-clamp-2">{salon.tagline || salon.description}</p>
                    <p className="text-[11px] text-stone-400 mt-2 flex items-center gap-1 font-medium">
                      <MapPin className="w-3 h-3 text-stone-400 shrink-0" />
                      {salon.address}
                    </p>

                    <div className="flex items-center gap-4 mt-4 text-xs text-stone-600 font-medium">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-stone-400" />
                        {salon.open_time} - {salon.close_time}
                      </div>
                      <div className="flex items-center gap-1">
                        <Scissors className="w-3.5 h-3.5 text-stone-400" />
                        {salon.services_count || 4} Services
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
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
      </div>

    </div>
  );
}

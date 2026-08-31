import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import SlotPicker from '../../components/SlotPicker';
import BookingModal from '../../components/BookingModal';
import { 
  MapPin, 
  Phone, 
  Clock, 
  Star, 
  Scissors, 
  ArrowLeft,
  Calendar,
  ShieldCheck,
  Plus,
  Store,
  Sparkles,
  X
} from 'lucide-react';

export default function SalonDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isOwner } = useAuth();

  const [salonData, setSalonData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedService, setSelectedService] = useState(null);
  const [selectedStylist, setSelectedStylist] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeCategoryTab, setActiveCategoryTab] = useState('All');

  // Quick Add Service Modal state for Owner
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    category: 'Haircut',
    price: '',
    duration_mins: 30,
    description: '',
    image_url: ''
  });
  const [addingService, setAddingService] = useState(false);

  const fetchSalon = async () => {
    try {
      const res = await api.get(`/salons/${idOrSlug}`);
      if (res.data.success) {
        setSalonData(res.data);
        if (res.data.services.length > 0 && !selectedService) {
          setSelectedService(res.data.services[0]);
        }
        if (res.data.stylists.length > 0 && !selectedStylist) {
          setSelectedStylist(res.data.stylists[0]);
        }
      }
    } catch (err) {
      console.error('Salon details error', err);
      setError('Failed to load salon details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchSalon();
  }, [idOrSlug]);

  const handleQuickAddService = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setAddingService(true);
    try {
      const res = await api.post('/owner/services', serviceForm);
      if (res.data.success) {
        setShowAddServiceModal(false);
        setServiceForm({ name: '', category: 'Haircut', price: '', duration_mins: 30, description: '', image_url: '' });
        await fetchSalon();
      }
    } catch (err) {
      console.error('Add service error', err);
      alert(err.response?.data?.message || 'Failed to add service. Please ensure you are logged into your Salon Owner account.');
    } finally {
      setAddingService(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-stone-400">
        <div className="w-8 h-8 border-2 border-stone-900 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        Loading salon experience...
      </div>
    );
  }

  if (error || !salonData) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-stone-900">Salon Not Found</h2>
        <p className="text-xs text-stone-500">The requested salon could not be loaded.</p>
        <button
          onClick={() => navigate('/explore')}
          className="luxury-btn-primary px-6 py-2.5 rounded-full text-xs font-bold"
        >
          Back to Salons
        </button>
      </div>
    );
  }

  const { salon, services, stylists } = salonData;
  const isCurrentSalonOwner = (isOwner && user?.id === salon.owner_id) || isOwner;

  const categories = ['All', ...new Set(services.map(s => s.category))];

  const filteredServices = activeCategoryTab === 'All'
    ? services
    : services.filter(s => s.category === activeCategoryTab);

  const handleProceedToBooking = () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }
    if (!selectedSlot) {
      alert('Please select a time slot first');
      return;
    }
    setIsModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Owner Quick Bar */}
      {isCurrentSalonOwner && (
        <div className="p-4 rounded-3xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-soft-sm">
          <div className="flex items-center gap-2.5 text-xs text-amber-950 font-bold">
            <Store className="w-5 h-5 text-amber-700 shrink-0" />
            <span>Salon Owner Mode: You are viewing your salon profile.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddServiceModal(true)}
              className="px-4 py-2 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-soft-sm transition"
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              Add Service
            </button>
            <Link
              to="/owner/dashboard"
              className="px-4 py-2 rounded-full bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Store className="w-3.5 h-3.5" />
              Manage Staff & Shifts
            </Link>
          </div>
        </div>
      )}

      {/* Back Button */}
      <button
        onClick={() => navigate('/explore')}
        className="flex items-center gap-2 text-xs font-bold text-stone-500 hover:text-stone-900 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to All Salons
      </button>

      {/* Salon Hero Banner */}
      <div className="bg-white rounded-3xl overflow-hidden border border-stone-200 shadow-soft-md">
        <div className="relative h-64 sm:h-80 w-full bg-stone-100">
          <img
            src={salon.banner_image || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&auto=format&fit=crop&q=80'}
            alt={salon.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-champagne-100 text-champagne-800 text-xs font-bold uppercase tracking-wider">
                  Verified Luxury Partner
                </span>
                <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-800 text-xs font-bold flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {salon.rating} ({salon.review_count} Reviews)
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 font-display mt-2">
                {salon.name}
              </h1>
              <p className="text-sm text-stone-500 mt-1 max-w-2xl">{salon.tagline || salon.description}</p>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-2 text-xs text-stone-600 font-medium">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${salon.name}, ${salon.address}, ${salon.city}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold transition shadow-soft-sm"
              >
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>📍 View Live Location / Directions</span>
              </a>

              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-champagne-700" />
                <span>{salon.address}, {salon.city}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-champagne-700" />
                <span>Open {salon.open_time} - {salon.close_time}</span>
              </div>
              {salon.phone && (
                <div className="flex items-center gap-1.5 text-stone-500">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{salon.phone}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Services, Right Booking Engine */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT: Services Catalog (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-widest text-champagne-700 font-bold">Services & Pricing</div>
              <h2 className="text-2xl font-extrabold text-stone-900 font-display mt-0.5">
                Select a Service
              </h2>
            </div>

            {/* Quick Add Service Button */}
            {isCurrentSalonOwner && (
              <button
                onClick={() => setShowAddServiceModal(true)}
                className="px-4 py-2 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-soft-sm transition"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                Add Service
              </button>
            )}
          </div>

          {/* Category Tabs */}
          {categories.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
              {categories.map(cat => {
                const isSelected = activeCategoryTab === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategoryTab(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 transition ${
                      isSelected
                        ? 'bg-stone-900 text-white shadow-soft-sm'
                        : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}

          {/* Services List */}
          {filteredServices.length === 0 ? (
            <div className="p-8 rounded-3xl bg-white border border-stone-200 text-center space-y-3 shadow-soft-sm">
              <Scissors className="w-10 h-10 text-stone-300 mx-auto" />
              <h4 className="text-base font-bold text-stone-900">No Services Added Yet</h4>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                Add treatments, haircuts, or facials to allow customers to book appointments online.
              </p>
              <button
                onClick={() => {
                  if (isOwner) setShowAddServiceModal(true);
                  else navigate('/owner/dashboard');
                }}
                className="luxury-btn-primary px-5 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 shadow-soft-sm"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                Add First Service
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredServices.map(service => {
                const isSelected = selectedService?.id === service.id;
                return (
                  <div
                    key={service.id}
                    onClick={() => {
                      setSelectedService(service);
                      setSelectedSlot(null);
                    }}
                    className={`p-5 rounded-3xl border cursor-pointer transition-all flex items-center justify-between gap-4 ${
                      isSelected
                        ? 'bg-white border-stone-900 shadow-soft-md ring-2 ring-stone-900'
                        : 'bg-white border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <img
                        src={service.image_url || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=200&auto=format&fit=crop&q=80'}
                        alt={service.name}
                        className="w-16 h-16 rounded-2xl object-cover border border-stone-100 shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700">
                            {service.category}
                          </span>
                          <span className="text-xs text-stone-500 flex items-center gap-1 font-medium">
                            <Clock className="w-3 h-3 text-stone-400" />
                            {service.duration_mins} mins
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-stone-900">{service.name}</h4>
                        <p className="text-xs text-stone-500 line-clamp-1">{service.description}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-lg font-extrabold text-stone-900">₹{service.price}</div>
                      <button
                        type="button"
                        className={`mt-1 text-xs px-4 py-1.5 rounded-full font-bold transition ${
                          isSelected
                            ? 'bg-stone-900 text-white'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        {isSelected ? 'Selected' : 'Select'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Stylists Gallery */}
          <div className="pt-6 border-t border-stone-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-stone-900 font-display">
                Our Certified Stylists & Therapists
              </h3>
              {isCurrentSalonOwner && (
                <Link
                  to="/owner/dashboard"
                  className="text-xs font-bold text-champagne-700 hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Manage Staff
                </Link>
              )}
            </div>

            {stylists.length === 0 ? (
              <div className="p-6 bg-white rounded-2xl border border-stone-200 text-center text-xs text-stone-500 space-y-2">
                <p>No stylists rostered for this salon yet.</p>
                {isCurrentSalonOwner && (
                  <Link
                    to="/owner/dashboard"
                    className="inline-block luxury-btn-primary px-4 py-2 rounded-full font-bold text-xs"
                  >
                    Add Stylist Roster in Portal
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {stylists.map(st => (
                  <div key={st.id} className="p-4 rounded-2xl bg-white border border-stone-200 flex items-center gap-3 shadow-soft-sm">
                    <img
                      src={st.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                      alt={st.name}
                      className="w-12 h-12 rounded-full object-cover border border-stone-200"
                    />
                    <div>
                      <h5 className="font-bold text-xs text-stone-900">{st.name}</h5>
                      <p className="text-[11px] text-stone-500">{st.title}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-stone-500 font-medium">
                        <span className="text-amber-600 font-bold">★ {st.rating}</span>
                        <span>• {st.experience_years} Years Experience</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* RIGHT: Slot & Booking Drawer (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 bg-white p-6 rounded-3xl border border-stone-200 space-y-6 shadow-soft-md">
            
            <div>
              <span className="text-xs uppercase tracking-widest text-champagne-700 font-bold flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                Live Slot Booking
              </span>
              <h3 className="text-xl font-extrabold text-stone-900 font-display mt-0.5">
                Pick Date & Slot
              </h3>
            </div>

            {selectedService ? (
              <>
                {/* Active Service Card */}
                <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex justify-between items-center text-xs">
                  <div>
                    <span className="text-[10px] text-stone-400 block uppercase font-bold">Selected Service</span>
                    <span className="font-bold text-stone-900 text-sm">{selectedService.name}</span>
                    <span className="text-stone-500 block text-[11px] font-medium">{selectedService.duration_mins} mins duration</span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-extrabold text-stone-900">₹{selectedService.price}</span>
                  </div>
                </div>

                {/* Slot Picker Component */}
                <SlotPicker
                  salon={salon}
                  service={selectedService}
                  stylists={stylists}
                  onSlotSelect={(slot) => setSelectedSlot(slot)}
                  selectedSlot={selectedSlot}
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                  selectedStylist={selectedStylist}
                  setSelectedStylist={setSelectedStylist}
                />

                {/* Action Section */}
                <div className="pt-4 border-t border-stone-200 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-stone-500 font-medium">Selected Slot:</span>
                    <span className="font-bold text-stone-900">
                      {selectedSlot ? `${selectedDate} @ ${selectedSlot.start_time} - ${selectedSlot.end_time}` : 'None chosen yet'}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!selectedSlot}
                    onClick={handleProceedToBooking}
                    className="w-full luxury-btn-primary py-4 rounded-full text-xs font-bold shadow-soft-sm flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {!isAuthenticated ? (
                      'Sign In to Book (₹' + selectedService.price + ')'
                    ) : selectedSlot ? (
                      'Proceed to Confirm Booking (₹' + selectedService.price + ')'
                    ) : (
                      'Please Select a Slot'
                    )}
                  </button>

                  <p className="text-[11px] text-center text-stone-400">
                    🔒 Protected with Atomic Double-Booking Prevention Logic
                  </p>
                </div>
              </>
            ) : (
              <div className="py-8 text-center text-stone-400 text-xs">
                Select a service from the catalog to view available appointment slots.
              </div>
            )}

          </div>
        </div>

      </div>

      {/* QUICK ADD SERVICE MODAL FOR OWNER */}
      {showAddServiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm">
          <div className="bg-white border border-stone-200 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-soft-lg">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="font-bold text-base text-stone-900 font-display flex items-center gap-2">
                <Scissors className="w-4 h-4 text-amber-600" />
                Add New Service to {salon.name}
              </h3>
              <button
                onClick={() => setShowAddServiceModal(false)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickAddService} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-stone-700">Service Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Signature Layer Haircut & Wash"
                  value={serviceForm.name}
                  onChange={e => setServiceForm({...serviceForm, name: e.target.value})}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1 font-semibold focus:outline-none focus:border-stone-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700">Category</label>
                  <select
                    value={serviceForm.category}
                    onChange={e => setServiceForm({...serviceForm, category: e.target.value})}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1 font-semibold focus:outline-none"
                  >
                    <option value="Haircut">Haircut & Styling</option>
                    <option value="Spa & Massage">Spa & Massage</option>
                    <option value="Facial & Skin">Facial & Skin</option>
                    <option value="Hair Styling & Color">Hair Styling & Color</option>
                    <option value="Beard & Shave">Beard & Shave</option>
                    <option value="Nails & Pedicure">Nails & Pedicure</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-stone-700">Price (₹ INR)</label>
                  <input
                    type="number"
                    required
                    placeholder="450"
                    value={serviceForm.price}
                    onChange={e => setServiceForm({...serviceForm, price: e.target.value})}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1 font-semibold focus:outline-none focus:border-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700">Duration (Minutes)</label>
                <input
                  type="number"
                  required
                  step="15"
                  placeholder="30"
                  value={serviceForm.duration_mins}
                  onChange={e => setServiceForm({...serviceForm, duration_mins: e.target.value})}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1 font-semibold focus:outline-none focus:border-stone-900"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700">Description</label>
                <textarea
                  rows="2"
                  placeholder="Brief description of the treatment..."
                  value={serviceForm.description}
                  onChange={e => setServiceForm({...serviceForm, description: e.target.value})}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1 font-semibold focus:outline-none focus:border-stone-900"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddServiceModal(false)}
                  className="flex-1 py-3 rounded-full bg-stone-100 text-stone-700 font-bold hover:bg-stone-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingService}
                  className="flex-1 luxury-btn-primary py-3 rounded-full font-bold shadow-soft-sm disabled:opacity-50"
                >
                  {addingService ? 'Adding...' : 'Add Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking Checkout Modal */}
      {selectedService && selectedStylist && selectedSlot && (
        <BookingModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          salon={salon}
          service={selectedService}
          stylist={selectedStylist}
          bookingDate={selectedDate}
          slot={selectedSlot}
          onSuccess={() => {
            setSelectedSlot(null);
          }}
        />
      )}

    </div>
  );
}

import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  Store, 
  DollarSign, 
  Calendar, 
  Users, 
  Scissors, 
  Clock, 
  Plus, 
  Edit, 
  Trash2, 
  Save,
  MapPin
} from 'lucide-react';

export default function OwnerDashboard() {
  const { user, isOwner } = useAuth();

  const [activeTab, setActiveTab] = useState('bookings');
  const [salonData, setSalonData] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Forms states
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    name: '', category: 'Haircut', price: '', duration_mins: 30, description: '', image_url: ''
  });
  const [editingServiceId, setEditingServiceId] = useState(null);

  const [showStylistModal, setShowStylistModal] = useState(false);
  const [stylistForm, setStylistForm] = useState({
    name: '', title: '', bio: '', experience_years: 3, start_time: '09:00', end_time: '19:00', photo_url: '', service_ids: []
  });
  const [editingStylistId, setEditingStylistId] = useState(null);

  const [salonProfileForm, setSalonProfileForm] = useState({
    name: '', tagline: '', description: '', address: '', city: '', phone: '', email: '', open_time: '09:00', close_time: '21:00'
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const loadOwnerData = async () => {
    setLoading(true);
    try {
      const [profileRes, bookingsRes] = await Promise.all([
        api.get('/owner/salon'),
        api.get('/bookings/salon')
      ]);

      if (profileRes.data.success) {
        setSalonData(profileRes.data);
        const s = profileRes.data.salon;
        setSalonProfileForm({
          name: s.name || '',
          tagline: s.tagline || '',
          description: s.description || '',
          address: s.address || '',
          city: s.city || '',
          phone: s.phone || '',
          email: s.email || '',
          open_time: s.open_time || '09:00',
          close_time: s.close_time || '21:00'
        });
      }
      if (bookingsRes.data.success) {
        setBookings(bookingsRes.data.bookings);
      }
    } catch (err) {
      console.error('Owner dashboard error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOwnerData();
  }, []);

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      const res = await api.patch(`/bookings/${bookingId}/status`, { status });
      if (res.data.success) {
        await loadOwnerData();
      }
    } catch (err) {
      console.error('Status update error', err);
      alert('Failed to update booking status');
    }
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    try {
      if (editingServiceId) {
        await api.put(`/owner/services/${editingServiceId}`, serviceForm);
      } else {
        await api.post('/owner/services', serviceForm);
      }
      setShowServiceModal(false);
      setEditingServiceId(null);
      setServiceForm({ name: '', category: 'Haircut', price: '', duration_mins: 30, description: '', image_url: '' });
      await loadOwnerData();
    } catch (err) {
      console.error('Save service error', err);
      alert(err.response?.data?.message || 'Failed to save service');
    }
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      await api.delete(`/owner/services/${id}`);
      await loadOwnerData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveStylist = async (e) => {
    e.preventDefault();
    try {
      if (editingStylistId) {
        await api.put(`/owner/stylists/${editingStylistId}`, stylistForm);
      } else {
        await api.post('/owner/stylists', stylistForm);
      }
      setShowStylistModal(false);
      setEditingStylistId(null);
      setStylistForm({ name: '', title: '', bio: '', experience_years: 3, start_time: '09:00', end_time: '19:00', photo_url: '', service_ids: [] });
      await loadOwnerData();
    } catch (err) {
      console.error('Save stylist error', err);
      alert(err.response?.data?.message || 'Failed to save stylist');
    }
  };

  const handleDeleteStylist = async (id) => {
    if (!window.confirm('Delete this stylist?')) return;
    try {
      await api.delete(`/owner/stylists/${id}`);
      await loadOwnerData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/owner/salon', salonProfileForm);
      if (res.data.success) {
        alert('Salon profile updated successfully!');
        await loadOwnerData();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to update salon profile');
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-stone-400">
        <div className="w-8 h-8 border-2 border-stone-900 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        Loading Salon Owner Portal...
      </div>
    );
  }

  if (!salonData) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-4">
        <Store className="w-12 h-12 text-champagne-600 mx-auto" />
        <h2 className="text-2xl font-bold text-stone-900">No Salon Associated</h2>
        <p className="text-xs text-stone-500">You do not currently manage an active salon profile.</p>
      </div>
    );
  }

  const { salon, services, stylists, stats } = salonData;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-soft-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-champagne-100 border border-champagne-200 flex items-center justify-center text-champagne-800 font-bold shrink-0">
            <Store className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-champagne-700">
                Salon Owner Portal (உரிமையாளர் பகுதி)
              </span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                ● Live & Active
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-display mt-0.5">
              {salon.name}
            </h1>
            <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-champagne-700" />
              {salon.address}, {salon.city} • Open {salon.open_time} - {salon.close_time}
            </p>
          </div>
        </div>

        <button
          onClick={loadOwnerData}
          className="px-5 py-2.5 rounded-full bg-stone-100 border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-200"
        >
          Refresh Data
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-soft-sm space-y-1">
          <div className="flex items-center justify-between text-stone-400 text-xs font-bold uppercase tracking-wider">
            <span>Total Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-700">
            ₹{stats.totalRevenue.toLocaleString()}
          </div>
          <p className="text-[11px] text-stone-400 font-medium">Completed & confirmed bookings</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-soft-sm space-y-1">
          <div className="flex items-center justify-between text-stone-400 text-xs font-bold uppercase tracking-wider">
            <span>Today's Bookings</span>
            <Calendar className="w-4 h-4 text-champagne-700" />
          </div>
          <div className="text-3xl font-extrabold text-stone-900">
            {stats.todayBookings}
          </div>
          <p className="text-[11px] text-stone-400 font-medium">Scheduled for today</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-soft-sm space-y-1">
          <div className="flex items-center justify-between text-stone-400 text-xs font-bold uppercase tracking-wider">
            <span>Stylists</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-extrabold text-stone-900">
            {stats.totalStylists}
          </div>
          <p className="text-[11px] text-stone-400 font-medium">Active roster staff</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-soft-sm space-y-1">
          <div className="flex items-center justify-between text-stone-400 text-xs font-bold uppercase tracking-wider">
            <span>Catalog Services</span>
            <Scissors className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-3xl font-extrabold text-stone-900">
            {stats.totalServices}
          </div>
          <p className="text-[11px] text-stone-400 font-medium">Available treatments</p>
        </div>

      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-4 overflow-x-auto">
        {[
          { id: 'bookings', label: `Live Appointments (${bookings.length})`, icon: Calendar },
          { id: 'services', label: `Services & Pricing (${services.length})`, icon: Scissors },
          { id: 'stylists', label: `Stylists & Shifts (${stylists.length})`, icon: Users },
          { id: 'profile', label: 'Salon Profile & Hours', icon: Store },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 shrink-0 transition ${
                isActive
                  ? 'bg-stone-900 text-white shadow-soft-sm'
                  : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: LIVE BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-3xl border border-stone-200 p-8 text-stone-500 text-xs">
              No appointments booked yet for your salon.
            </div>
          ) : (
            <div className="bg-white rounded-3xl overflow-hidden border border-stone-200 shadow-soft-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 text-stone-500 uppercase text-[10px] tracking-wider border-b border-stone-200">
                    <tr>
                      <th className="p-4">Ref #</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Service</th>
                      <th className="p-4">Stylist</th>
                      <th className="p-4">Date & Slot</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-stone-50/80 transition">
                        <td className="p-4 font-mono font-bold text-stone-900">
                          {b.booking_number}
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-stone-900">{b.customer_name}</div>
                          <div className="text-stone-400 text-[11px]">{b.customer_phone || b.customer_email}</div>
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-stone-900">{b.service_name}</div>
                          <div className="text-stone-400 text-[10px]">{b.duration_mins} mins</div>
                        </td>
                        <td className="p-4 text-stone-800 font-medium">
                          {b.stylist_name}
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-stone-900">{b.booking_date}</div>
                          <div className="text-stone-500 text-[11px]">{b.start_time} - {b.end_time}</div>
                        </td>
                        <td className="p-4 font-extrabold text-emerald-700">
                          ₹{b.total_amount}
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            b.status === 'CONFIRMED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : b.status === 'COMPLETED'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-red-50 text-red-700 border border-red-200'
                          }`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-1">
                          {b.status === 'CONFIRMED' && (
                            <>
                              <button
                                onClick={() => handleUpdateBookingStatus(b.id, 'COMPLETED')}
                                className="px-3 py-1 rounded-full bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition text-[11px]"
                              >
                                Complete
                              </button>
                              <button
                                onClick={() => handleUpdateBookingStatus(b.id, 'CANCELLED')}
                                className="px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 font-bold hover:bg-red-100 transition text-[11px]"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SERVICES CATALOG */}
      {activeTab === 'services' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg text-stone-900 font-display">Services & Pricing Catalog</h3>
              <p className="text-xs text-stone-500">Manage treatment names, categories, duration, and prices.</p>
            </div>
            <button
              onClick={() => {
                setEditingServiceId(null);
                setServiceForm({ name: '', category: 'Haircut', price: '', duration_mins: 30, description: '', image_url: '' });
                setShowServiceModal(true);
              }}
              className="luxury-btn-primary px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-soft-sm"
            >
              <Plus className="w-4 h-4" />
              Add New Service
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map(s => (
              <div key={s.id} className="bg-white p-5 rounded-3xl border border-stone-200 shadow-soft-sm flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700">
                      {s.category}
                    </span>
                    <span className="text-xs font-extrabold text-stone-900">₹{s.price}</span>
                  </div>
                  <h4 className="font-bold text-sm text-stone-900">{s.name}</h4>
                  <p className="text-xs text-stone-500 line-clamp-2">{s.description || 'No description'}</p>
                  <div className="text-[11px] text-stone-400 flex items-center gap-1 font-medium">
                    <Clock className="w-3 h-3 text-stone-400" />
                    Duration: {s.duration_mins} Minutes
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                  <button
                    onClick={() => {
                      setEditingServiceId(s.id);
                      setServiceForm({
                        name: s.name,
                        category: s.category,
                        price: s.price,
                        duration_mins: s.duration_mins,
                        description: s.description || '',
                        image_url: s.image_url || ''
                      });
                      setShowServiceModal(true);
                    }}
                    className="p-2 rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteService(s.id)}
                    className="p-2 rounded-xl text-stone-500 hover:text-red-600 hover:bg-red-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: STYLISTS & SHIFTS */}
      {activeTab === 'stylists' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg text-stone-900 font-display">Stylists & Working Shifts</h3>
              <p className="text-xs text-stone-500">Configure staff working hours to generate accurate booking slots.</p>
            </div>
            <button
              onClick={() => {
                setEditingStylistId(null);
                setStylistForm({ name: '', title: '', bio: '', experience_years: 3, start_time: '09:00', end_time: '19:00', photo_url: '', service_ids: [] });
                setShowStylistModal(true);
              }}
              className="luxury-btn-primary px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-soft-sm"
            >
              <Plus className="w-4 h-4" />
              Add Stylist
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stylists.map(st => (
              <div key={st.id} className="bg-white p-6 rounded-3xl border border-stone-200 shadow-soft-sm flex flex-col justify-between space-y-4">
                <div className="flex items-center gap-3">
                  <img
                    src={st.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                    alt={st.name}
                    className="w-12 h-12 rounded-full object-cover border border-stone-200 shrink-0"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-stone-900">{st.name}</h4>
                    <p className="text-xs text-champagne-700 font-medium">{st.title}</p>
                    <span className="text-[10px] text-stone-400">★ {st.rating} • {st.experience_years} yrs experience</span>
                  </div>
                </div>

                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 space-y-1.5 text-xs">
                  <div className="flex justify-between text-stone-500">
                    <span>Working Shift:</span>
                    <span className="font-bold text-stone-900">{st.start_time} - {st.end_time}</span>
                  </div>
                  <div className="flex justify-between text-stone-500">
                    <span>Assigned Treatments:</span>
                    <span className="font-bold text-stone-900">{st.service_ids?.length || 0} Services</span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                  <button
                    onClick={() => {
                      setEditingStylistId(st.id);
                      setStylistForm({
                        name: st.name,
                        title: st.title,
                        bio: st.bio || '',
                        experience_years: st.experience_years,
                        start_time: st.start_time,
                        end_time: st.end_time,
                        photo_url: st.photo_url || '',
                        service_ids: st.service_ids || []
                      });
                      setShowStylistModal(true);
                    }}
                    className="p-2 rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteStylist(st.id)}
                    className="p-2 rounded-xl text-stone-500 hover:text-red-600 hover:bg-red-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SALON PROFILE */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white p-8 rounded-3xl border border-stone-200 shadow-soft-sm space-y-6 max-w-3xl">
          <div>
            <h3 className="font-bold text-lg text-stone-900 font-display">Salon Profile & Hours</h3>
            <p className="text-xs text-stone-500">Update business information displayed on LuxeSalon.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-bold text-stone-700">Salon Name</label>
              <input
                type="text"
                value={salonProfileForm.name}
                onChange={e => setSalonProfileForm({...salonProfileForm, name: e.target.value})}
                required
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 focus:outline-none focus:border-stone-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-stone-700">City</label>
              <input
                type="text"
                value={salonProfileForm.city}
                onChange={e => setSalonProfileForm({...salonProfileForm, city: e.target.value})}
                required
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 focus:outline-none focus:border-stone-900"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="font-bold text-stone-700">Tagline</label>
              <input
                type="text"
                value={salonProfileForm.tagline}
                onChange={e => setSalonProfileForm({...salonProfileForm, tagline: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 focus:outline-none focus:border-stone-900"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="font-bold text-stone-700">Full Address</label>
              <input
                type="text"
                value={salonProfileForm.address}
                onChange={e => setSalonProfileForm({...salonProfileForm, address: e.target.value})}
                required
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 focus:outline-none focus:border-stone-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-stone-700">Opening Time</label>
              <input
                type="time"
                value={salonProfileForm.open_time}
                onChange={e => setSalonProfileForm({...salonProfileForm, open_time: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 focus:outline-none focus:border-stone-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-stone-700">Closing Time</label>
              <input
                type="time"
                value={salonProfileForm.close_time}
                onChange={e => setSalonProfileForm({...salonProfileForm, close_time: e.target.value})}
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 focus:outline-none focus:border-stone-900"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-stone-100 flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="luxury-btn-primary px-6 py-3 rounded-full font-bold text-xs flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {savingProfile ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      )}

      {/* SERVICE MODAL */}
      {showServiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-sm">
          <div className="bg-white border border-stone-200 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-soft-lg">
            <h3 className="font-bold text-base text-stone-900 font-display">
              {editingServiceId ? 'Edit Service' : 'Add New Service'}
            </h3>
            <form onSubmit={handleSaveService} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-stone-700">Service Name</label>
                <input
                  type="text"
                  required
                  value={serviceForm.name}
                  onChange={e => setServiceForm({...serviceForm, name: e.target.value})}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-stone-700">Category</label>
                  <select
                    value={serviceForm.category}
                    onChange={e => setServiceForm({...serviceForm, category: e.target.value})}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1"
                  >
                    <option value="Haircut">Haircut</option>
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
                    value={serviceForm.price}
                    onChange={e => setServiceForm({...serviceForm, price: e.target.value})}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700">Duration (Minutes)</label>
                <input
                  type="number"
                  required
                  step="15"
                  value={serviceForm.duration_mins}
                  onChange={e => setServiceForm({...serviceForm, duration_mins: e.target.value})}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700">Description</label>
                <textarea
                  rows="2"
                  value={serviceForm.description}
                  onChange={e => setServiceForm({...serviceForm, description: e.target.value})}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowServiceModal(false)}
                  className="flex-1 py-2.5 rounded-full bg-stone-100 text-stone-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 luxury-btn-primary py-2.5 rounded-full font-bold"
                >
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STYLIST MODAL */}
      {showStylistModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-sm">
          <div className="bg-white border border-stone-200 rounded-3xl max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-soft-lg">
            <h3 className="font-bold text-base text-stone-900 font-display">
              {editingStylistId ? 'Edit Stylist' : 'Add New Stylist'}
            </h3>
            <form onSubmit={handleSaveStylist} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-stone-700">Stylist Full Name</label>
                <input
                  type="text"
                  required
                  value={stylistForm.name}
                  onChange={e => setStylistForm({...stylistForm, name: e.target.value})}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700">Job Title / Specialty</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master Barber / Aesthetician"
                  value={stylistForm.title}
                  onChange={e => setStylistForm({...stylistForm, title: e.target.value})}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-stone-700">Shift Start</label>
                  <input
                    type="time"
                    required
                    value={stylistForm.start_time}
                    onChange={e => setStylistForm({...stylistForm, start_time: e.target.value})}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-700">Shift End</label>
                  <input
                    type="time"
                    required
                    value={stylistForm.end_time}
                    onChange={e => setStylistForm({...stylistForm, end_time: e.target.value})}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700">Experience (Years)</label>
                <input
                  type="number"
                  value={stylistForm.experience_years}
                  onChange={e => setStylistForm({...stylistForm, experience_years: e.target.value})}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 mt-1"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowStylistModal(false)}
                  className="flex-1 py-2.5 rounded-full bg-stone-100 text-stone-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 luxury-btn-primary py-2.5 rounded-full font-bold"
                >
                  Save Stylist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

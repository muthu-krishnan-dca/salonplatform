import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  Scissors, 
  ArrowRight
} from 'lucide-react';

export default function MyBookingsPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/my');
      if (res.data.success) {
        setBookings(res.data.bookings);
      }
    } catch (err) {
      console.error('Error fetching bookings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchBookings();
  }, [isAuthenticated]);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;

    setCancellingId(bookingId);
    try {
      const res = await api.post(`/bookings/${bookingId}/cancel`);
      if (res.data.success) {
        await fetchBookings();
      }
    } catch (err) {
      console.error('Cancel booking error', err);
      alert(err.response?.data?.message || 'Failed to cancel appointment');
    } finally {
      setCancellingId(null);
    }
  };

  const filteredBookings = filterStatus === 'ALL'
    ? bookings
    : bookings.filter(b => b.status === filterStatus);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return (
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Completed
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" /> Cancelled
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-bold">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-champagne-700 font-bold">Appointments</span>
          <h1 className="text-3xl font-extrabold text-stone-900 font-display mt-0.5">
            My Salon Bookings
          </h1>
          <p className="text-xs sm:text-sm text-stone-500">
            Track upcoming appointments, reschedule or cancel anytime.
          </p>
        </div>

        <Link
          to="/explore"
          className="luxury-btn-primary px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 self-start sm:self-auto shadow-soft-sm"
        >
          <Scissors className="w-4 h-4" />
          Book New Appointment
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-4">
        {['ALL', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition ${
              filterStatus === st
                ? 'bg-stone-900 text-white shadow-soft-sm'
                : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-300'
            }`}
          >
            {st === 'ALL' ? 'All Bookings' : st.charAt(0) + st.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="py-20 text-center text-stone-400">
          <div className="w-8 h-8 border-2 border-stone-900 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading your reservations...
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-stone-200 p-8 space-y-4 shadow-soft-sm">
          <Calendar className="w-12 h-12 text-stone-300 mx-auto" />
          <h3 className="text-lg font-bold text-stone-900">No Bookings Found</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            You don't have any appointments matching this status. Explore our top salons and book your slot!
          </p>
          <Link
            to="/explore"
            className="luxury-btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold"
          >
            Explore Salons
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => (
            <div
              key={b.id}
              className="bg-white p-6 rounded-3xl border border-stone-200 shadow-soft-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              {/* Left Details */}
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-mono font-bold text-stone-900 bg-stone-100 px-2.5 py-0.5 rounded-full border border-stone-200">
                    {b.booking_number}
                  </span>
                  {getStatusBadge(b.status)}
                  <span className="text-xs text-stone-500 font-medium">
                    {b.payment_status === 'PAID_ONLINE' ? 'Paid Online' : 'Pay at Salon'}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-stone-900">{b.salon_name}</h3>
                  <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-champagne-700 shrink-0" />
                    {b.salon_address}, {b.salon_city}
                  </p>
                </div>

                <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-stone-400 text-[10px] uppercase font-bold block">Service</span>
                    <span className="font-bold text-stone-900">{b.service_name} ({b.duration_mins} mins)</span>
                  </div>
                  <div>
                    <span className="text-stone-400 text-[10px] uppercase font-bold block">Stylist</span>
                    <span className="font-bold text-stone-900">{b.stylist_name} ({b.stylist_title})</span>
                  </div>
                </div>

                {/* Live Location Navigation & Contact */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.salon_name}, ${b.salon_address}, ${b.salon_city}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition shadow-soft-sm group"
                  >
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 group-hover:scale-110 transition-transform" />
                    <span>📍 Get Live Directions (Google Maps)</span>
                  </a>

                  {b.salon_phone && (
                    <a
                      href={`tel:${b.salon_phone}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition"
                    >
                      <span>📞 Call Salon ({b.salon_phone})</span>
                    </a>
                  )}
                </div>

                {b.notes && (
                  <p className="text-xs text-stone-500 italic">
                    Note: "{b.notes}"
                  </p>
                )}
              </div>

              {/* Right Slot Info & Action */}
              <div className="md:border-l md:border-stone-100 md:pl-6 flex flex-col justify-between items-start md:items-end gap-4 shrink-0">
                <div className="text-left md:text-right">
                  <div className="text-xs font-bold text-stone-400 uppercase tracking-wider">Date & Time</div>
                  <div className="text-base font-extrabold text-stone-900 mt-0.5 flex items-center gap-1.5 md:justify-end">
                    <Calendar className="w-4 h-4 text-champagne-700" />
                    {b.booking_date}
                  </div>
                  <div className="text-sm font-bold text-champagne-700 flex items-center gap-1.5 md:justify-end mt-0.5">
                    <Clock className="w-4 h-4" />
                    {b.start_time} - {b.end_time}
                  </div>
                  <div className="text-xl font-extrabold text-stone-900 mt-2">
                    ₹{b.total_amount}
                  </div>
                </div>

                {b.status === 'CONFIRMED' && (
                  <button
                    onClick={() => handleCancelBooking(b.id)}
                    disabled={cancellingId === b.id}
                    className="px-4 py-2 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-bold hover:bg-red-100 transition disabled:opacity-50"
                  >
                    {cancellingId === b.id ? 'Cancelling...' : 'Cancel Appointment'}
                  </button>
                )}
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}

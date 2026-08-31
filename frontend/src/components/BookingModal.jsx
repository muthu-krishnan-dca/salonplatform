import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Building,
  CreditCard,
  Sparkles,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export default function BookingModal({
  isOpen,
  onClose,
  salon,
  service,
  stylist,
  bookingDate,
  slot,
  onSuccess
}) {
  const navigate = useNavigate();
  const [notes, setNotes] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('PAID_AT_SALON');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  if (!isOpen) return null;

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        salonId: salon.id,
        stylistId: stylist.id,
        serviceId: service.id,
        bookingDate: bookingDate,
        startTime: slot.start_time,
        notes,
        paymentStatus
      };

      const res = await api.post('/bookings', payload);
      if (res.data.success) {
        setConfirmedBooking(res.data.booking);
        if (onSuccess) onSuccess(res.data.booking);
      }
    } catch (err) {
      console.error('Booking failed', err);
      if (err.response?.data?.code === 'SLOT_COLLISION') {
        setError('Double-Booking Prevented: This time slot was just booked by another customer. Please select another slot.');
      } else {
        setError(err.response?.data?.message || 'Booking submission failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white border border-stone-200 rounded-3xl max-w-lg w-full overflow-hidden shadow-soft-lg relative">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-stone-50">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-champagne-600" />
            <h3 className="font-bold text-base text-stone-900 font-display">
              {confirmedBooking ? 'Appointment Confirmed!' : 'Review & Confirm Appointment'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {confirmedBooking ? (
            /* Success State Receipt */
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-emerald-100 border border-emerald-200 rounded-full flex items-center justify-center mx-auto text-emerald-600 animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <span className="text-xs uppercase tracking-widest text-emerald-700 font-extrabold">
                  Reservation Confirmed
                </span>
                <h4 className="text-2xl font-extrabold text-stone-900 mt-1">
                  Booking #{confirmedBooking.booking_number}
                </h4>
                <p className="text-xs text-stone-500 mt-1">
                  Your appointment slot has been safely reserved in the salon roster.
                </p>
              </div>

              {/* Receipt Ticket */}
              <div className="bg-stone-50 border border-dashed border-stone-300 rounded-2xl p-5 text-left space-y-3 text-xs">
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-500 font-medium">Salon:</span>
                  <span className="font-bold text-stone-900">{salon.name}</span>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-500 font-medium">Service:</span>
                  <span className="font-bold text-stone-900">{service.name} ({service.duration_mins} mins)</span>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-500 font-medium">Stylist:</span>
                  <span className="font-bold text-stone-900">{stylist.name}</span>
                </div>
                <div className="flex justify-between border-b border-stone-200 pb-2">
                  <span className="text-stone-500 font-medium">Date & Time:</span>
                  <span className="font-bold text-stone-900">{confirmedBooking.booking_date} at {confirmedBooking.start_time} - {confirmedBooking.end_time}</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-stone-500 font-bold">Total Price:</span>
                  <span className="text-base font-extrabold text-emerald-700">₹{service.price}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${salon.name}, ${salon.address}, ${salon.city}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 px-4 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 shadow-soft-sm transition"
                >
                  <span>📍 Live Directions (Google Maps)</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/my-bookings');
                  }}
                  className="flex-1 py-3.5 luxury-btn-primary rounded-full text-xs font-bold flex items-center justify-center gap-2"
                >
                  View My Bookings
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* Booking Form */
            <form onSubmit={handleBookAppointment} className="space-y-5">
              
              {error && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Summary Cards */}
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-stone-500">Salon:</span>
                  <span className="font-bold text-stone-900">{salon.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Service:</span>
                  <span className="font-bold text-stone-900">{service.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Stylist:</span>
                  <span className="font-bold text-stone-900">{stylist.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Appointment Slot:</span>
                  <span className="font-bold text-stone-900">{bookingDate} @ {slot.start_time} - {slot.end_time}</span>
                </div>
                <div className="flex justify-between border-t border-stone-200 pt-2 text-sm">
                  <span className="font-bold text-stone-700">Amount to Pay:</span>
                  <span className="font-extrabold text-emerald-700 text-base">₹{service.price}</span>
                </div>
              </div>

              {/* Customer Notes */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Special Notes / Preferences (Optional)
                </label>
                <textarea
                  rows="2"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Skin sensitivity, specific haircut style reference..."
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900"
                />
              </div>

              {/* Payment Mode */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-2">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentStatus('PAID_AT_SALON')}
                    className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                      paymentStatus === 'PAID_AT_SALON'
                        ? 'bg-stone-900 text-white border-stone-900 shadow-soft-sm'
                        : 'bg-stone-50 border-stone-200 text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    <Building className="w-4 h-4" />
                    Pay at Salon (Cash/UPI)
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentStatus('PAID_ONLINE')}
                    className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                      paymentStatus === 'PAID_ONLINE'
                        ? 'bg-stone-900 text-white border-stone-900 shadow-soft-sm'
                        : 'bg-stone-50 border-stone-200 text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    Pay Online (Instant)
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-3 rounded-full bg-stone-100 text-stone-700 font-bold text-xs hover:bg-stone-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 luxury-btn-primary py-3 rounded-full text-xs font-bold flex items-center justify-center gap-2 shadow-soft-sm disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Securing Slot...
                    </>
                  ) : (
                    <>Confirm Booking (₹{service.price})</>
                  )}
                </button>
              </div>

            </form>
          )}
        </div>

      </div>
    </div>
  );
}

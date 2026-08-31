import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Calendar, Clock, User, CheckCircle2, AlertCircle } from 'lucide-react';

export default function SlotPicker({ salon, service, stylists, onSlotSelect, selectedSlot, selectedDate, setSelectedDate, selectedStylist, setSelectedStylist }) {
  const [dates, setDates] = useState([]);
  const [slotsData, setSlotsData] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [error, setError] = useState(null);

  // Generate next 7 days
  useEffect(() => {
    const nextDays = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      
      const dayName = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' });
      const formattedDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      nextDays.push({ dateStr, dayName, formattedDate });
    }
    setDates(nextDays);
    if (!selectedDate && nextDays.length > 0) {
      setSelectedDate(nextDays[0].dateStr);
    }
  }, []);

  // Filter stylists that provide this service
  const eligibleStylists = stylists.filter(st => {
    if (!st.service_ids || st.service_ids.length === 0) return true;
    return st.service_ids.includes(service?.id);
  });

  // Auto-select first stylist if none chosen
  useEffect(() => {
    if (eligibleStylists.length > 0 && !selectedStylist) {
      setSelectedStylist(eligibleStylists[0]);
    }
  }, [service, eligibleStylists]);

  // Fetch slots whenever stylist, service, or date changes
  useEffect(() => {
    if (!selectedStylist || !service || !selectedDate) return;

    const fetchSlots = async () => {
      setLoadingSlots(true);
      setError(null);
      try {
        const res = await api.get(`/bookings/slots`, {
          params: {
            stylistId: selectedStylist.id,
            serviceId: service.id,
            date: selectedDate
          }
        });
        if (res.data.success) {
          setSlotsData(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching slots', err);
        setError(err.response?.data?.message || 'Could not load slots');
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [selectedStylist?.id, service?.id, selectedDate]);

  return (
    <div className="space-y-6">
      
      {/* 1. Pick Stylist */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-3 flex items-center gap-2">
          <User className="w-4 h-4 text-champagne-700" />
          Step 1: Choose Your Stylist (நிபுணர் தேர்வு)
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {eligibleStylists.map(stylist => {
            const isSelected = selectedStylist?.id === stylist.id;
            return (
              <div
                key={stylist.id}
                onClick={() => setSelectedStylist(stylist)}
                className={`p-3.5 rounded-2xl cursor-pointer border transition-all flex items-center gap-3 ${
                  isSelected 
                    ? 'bg-stone-900 text-white border-stone-900 shadow-soft-md' 
                    : 'bg-stone-50 border-stone-200 text-stone-900 hover:border-stone-300'
                }`}
              >
                <img 
                  src={stylist.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'} 
                  alt={stylist.name} 
                  className="w-12 h-12 rounded-full object-cover border border-white/20 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-xs truncate">{stylist.name}</h4>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-champagne-400 shrink-0" />}
                  </div>
                  <p className={`text-[11px] truncate ${isSelected ? 'text-stone-300' : 'text-stone-500'}`}>
                    {stylist.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      isSelected ? 'bg-stone-800 text-champagne-300' : 'bg-champagne-100 text-champagne-800'
                    }`}>
                      ★ {stylist.rating || '4.9'}
                    </span>
                    <span className={`text-[10px] ${isSelected ? 'text-stone-400' : 'text-stone-500'}`}>
                      {stylist.experience_years} yrs exp
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Pick Date */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-3 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-champagne-700" />
          Step 2: Select Date (தேதி தேர்வு)
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {dates.map((d) => {
            const isSelected = selectedDate === d.dateStr;
            return (
              <button
                key={d.dateStr}
                type="button"
                onClick={() => setSelectedDate(d.dateStr)}
                className={`flex-shrink-0 px-4 py-3 rounded-2xl border text-center transition-all ${
                  isSelected 
                    ? 'bg-stone-900 text-white border-stone-900 font-bold shadow-soft-md scale-105' 
                    : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300'
                }`}
              >
                <div className="text-[10px] uppercase tracking-wider font-bold opacity-75">{d.dayName}</div>
                <div className="text-sm font-extrabold mt-0.5">{d.formattedDate}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Pick Available Time Slot */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-2">
            <Clock className="w-4 h-4 text-champagne-700" />
            Step 3: Select Available Time Slot (நேர Slot)
          </label>
          {slotsData && (
            <span className="text-xs font-semibold text-stone-500">
              <span className="text-emerald-600 font-bold">{slotsData.available_slots_count}</span> available
            </span>
          )}
        </div>

        {loadingSlots ? (
          <div className="py-8 text-center bg-stone-50 rounded-2xl border border-stone-200">
            <div className="w-6 h-6 border-2 border-stone-900 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-stone-500">Checking real-time stylist availability...</p>
          </div>
        ) : error ? (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        ) : slotsData && slotsData.slots.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 max-h-64 overflow-y-auto pr-1">
            {slotsData.slots.map((slot, index) => {
              const isSelected = selectedSlot?.start_time === slot.start_time;
              const isAvailable = slot.is_available;

              return (
                <button
                  key={index}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => onSlotSelect(slot)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all text-center flex flex-col items-center justify-center ${
                    !isAvailable
                      ? 'bg-stone-100 border-stone-200 text-stone-400 line-through cursor-not-allowed opacity-60'
                      : isSelected
                      ? 'bg-emerald-600 text-white font-extrabold border-emerald-600 shadow-soft-sm scale-105'
                      : 'bg-white border-stone-200 text-stone-800 hover:border-stone-400 hover:bg-stone-50'
                  }`}
                >
                  <span>{slot.start_time}</span>
                  <span className={`text-[9px] font-medium ${isSelected ? 'text-white' : 'text-stone-400'}`}>
                    {isAvailable ? 'Available' : 'Booked'}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="py-8 text-center bg-stone-50 rounded-2xl border border-stone-200 text-stone-500 text-xs">
            No time slots available for this stylist on this date.
          </div>
        )}
      </div>

    </div>
  );
}

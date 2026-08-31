import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  ShieldAlert, 
  DollarSign, 
  TrendingUp, 
  Store, 
  Users, 
  Calendar, 
  MapPin, 
  Scissors
} from 'lucide-react';

export default function AdminDashboard() {
  const { user, isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [statsData, setStatsData] = useState(null);
  const [salonsList, setSalonsList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [dashRes, salonsRes, usersRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/salons'),
        api.get('/admin/users')
      ]);

      if (dashRes.data.success) setStatsData(dashRes.data);
      if (salonsRes.data.success) setSalonsList(salonsRes.data.salons);
      if (usersRes.data.success) setUsersList(usersRes.data.users);
    } catch (err) {
      console.error('Admin portal load error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleUpdateSalonStatus = async (salonId, status) => {
    try {
      const res = await api.patch(`/admin/salons/${salonId}/status`, { status });
      if (res.data.success) {
        await loadAdminData();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-stone-400">
        <div className="w-8 h-8 border-2 border-stone-900 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        Loading Platform Admin Dashboard...
      </div>
    );
  }

  const { stats, recentBookings, revenueByCity } = statsData || { stats: {}, recentBookings: [], revenueByCity: [] };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Admin Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-soft-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-red-700">
                Platform Admin Portal (நிர்வாகக் குழு)
              </span>
              <span className="text-[10px] bg-red-100 text-red-800 font-bold px-2.5 py-0.5 rounded-full">
                Superuser Access
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-display mt-0.5">
              LuxeSalon Platform Analytics
            </h1>
            <p className="text-xs text-stone-500 mt-0.5">
              Multi-city revenue analytics, salon verification & user management.
            </p>
          </div>
        </div>

        <button
          onClick={loadAdminData}
          className="px-5 py-2.5 rounded-full bg-stone-100 border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-200"
        >
          Refresh Statistics
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        
        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-soft-sm space-y-1">
          <div className="flex items-center justify-between text-stone-400 text-xs font-bold uppercase tracking-wider">
            <span>Platform GMV</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-700">
            ₹{(stats.totalRevenue || 0).toLocaleString()}
          </div>
          <p className="text-[10px] text-stone-400 font-medium">Gross revenue volume</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-soft-sm space-y-1">
          <div className="flex items-center justify-between text-stone-400 text-xs font-bold uppercase tracking-wider">
            <span>Bookings</span>
            <Calendar className="w-4 h-4 text-champagne-700" />
          </div>
          <div className="text-2xl font-extrabold text-stone-900">
            {stats.totalBookings || 0}
          </div>
          <p className="text-[10px] text-stone-400 font-medium">Completed slots</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-soft-sm space-y-1">
          <div className="flex items-center justify-between text-stone-400 text-xs font-bold uppercase tracking-wider">
            <span>Salons</span>
            <Store className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-extrabold text-stone-900">
            {stats.activeSalons || 0}
          </div>
          <p className="text-[10px] text-stone-400 font-medium">Active partners</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-soft-sm space-y-1">
          <div className="flex items-center justify-between text-stone-400 text-xs font-bold uppercase tracking-wider">
            <span>Customers</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-stone-900">
            {stats.totalCustomers || 0}
          </div>
          <p className="text-[10px] text-stone-400 font-medium">Registered users</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-soft-sm space-y-1">
          <div className="flex items-center justify-between text-stone-400 text-xs font-bold uppercase tracking-wider">
            <span>Stylists</span>
            <Scissors className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-extrabold text-stone-900">
            {stats.totalStylists || 0}
          </div>
          <p className="text-[10px] text-stone-400 font-medium">Rostered staff</p>
        </div>

      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-4">
        {[
          { id: 'overview', label: 'Platform Analytics & Feed' },
          { id: 'salons', label: `Salons Directory & Approvals (${salonsList.length})` },
          { id: 'users', label: `Users & Roles (${usersList.length})` },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition ${
              activeTab === tab.id
                ? 'bg-stone-900 text-white shadow-soft-sm'
                : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-stone-200 shadow-soft-sm space-y-4">
            <h3 className="font-bold text-base text-stone-900 font-display flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              City-Wise Revenue & Bookings
            </h3>
            
            <div className="space-y-3">
              {revenueByCity.map(rc => (
                <div key={rc.city} className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-champagne-700" />
                      {rc.city}
                    </div>
                    <div className="text-[11px] text-stone-500">{rc.bookings_count} Bookings completed</div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-emerald-700 text-sm">
                      ₹{rc.total_revenue.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-stone-400 font-bold uppercase">Volume</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-stone-200 shadow-soft-sm space-y-4">
            <h3 className="font-bold text-base text-stone-900 font-display flex items-center gap-2">
              <Calendar className="w-4 h-4 text-champagne-700" />
              Live Platform Bookings Feed
            </h3>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {recentBookings.map(b => (
                <div key={b.id} className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 flex items-center justify-between text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-stone-900">{b.booking_number}</span>
                      <span className="font-bold text-stone-900">{b.customer_name}</span>
                    </div>
                    <div className="text-stone-500 text-[11px] mt-0.5">
                      {b.salon_name} ({b.salon_city}) • {b.service_name}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-emerald-700">₹{b.total_amount}</div>
                    <div className="text-[10px] text-stone-400">{b.booking_date} @ {b.start_time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: SALONS DIRECTORY */}
      {activeTab === 'salons' && (
        <div className="bg-white rounded-3xl overflow-hidden border border-stone-200 shadow-soft-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-500 uppercase text-[10px] tracking-wider border-b border-stone-200">
                <tr>
                  <th className="p-4">Salon Name</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Owner Contact</th>
                  <th className="p-4">Bookings</th>
                  <th className="p-4">Gross Revenue</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {salonsList.map(s => (
                  <tr key={s.id} className="hover:bg-stone-50/80 transition">
                    <td className="p-4 font-bold text-stone-900">
                      {s.name}
                    </td>
                    <td className="p-4 text-stone-600">
                      {s.address}, {s.city}
                    </td>
                    <td className="p-4">
                      <div className="text-stone-900 font-bold">{s.owner_name}</div>
                      <div className="text-stone-400 text-[11px]">{s.owner_email} • {s.owner_phone}</div>
                    </td>
                    <td className="p-4 font-bold text-stone-900">
                      {s.total_bookings}
                    </td>
                    <td className="p-4 font-extrabold text-emerald-700">
                      ₹{s.total_revenue.toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        s.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : s.status === 'PENDING_APPROVAL'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-1">
                      {s.status !== 'ACTIVE' && (
                        <button
                          onClick={() => handleUpdateSalonStatus(s.id, 'ACTIVE')}
                          className="px-3 py-1 rounded-full bg-emerald-600 text-white font-bold hover:bg-emerald-700 text-[11px]"
                        >
                          Approve
                        </button>
                      )}
                      {s.status !== 'SUSPENDED' && (
                        <button
                          onClick={() => handleUpdateSalonStatus(s.id, 'SUSPENDED')}
                          className="px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 font-bold hover:bg-red-100 text-[11px]"
                        >
                          Suspend
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: USERS */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl overflow-hidden border border-stone-200 shadow-soft-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-500 uppercase text-[10px] tracking-wider border-b border-stone-200">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Bookings Count</th>
                  <th className="p-4">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {usersList.map(u => (
                  <tr key={u.id} className="hover:bg-stone-50/80 transition">
                    <td className="p-4 font-bold text-stone-900 flex items-center gap-2">
                      <img
                        src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50&auto=format&fit=crop&q=80'}
                        alt=""
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      {u.name}
                    </td>
                    <td className="p-4 text-stone-600">{u.email}</td>
                    <td className="p-4 text-stone-500">{u.phone || 'N/A'}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        u.role === 'ADMIN'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : u.role === 'SALON_OWNER'
                          ? 'bg-champagne-100 text-champagne-800 border border-champagne-300'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-stone-900">{u.bookings_count}</td>
                    <td className="p-4 text-stone-400 text-[11px]">{u.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}

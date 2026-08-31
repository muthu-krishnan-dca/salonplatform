import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Scissors, Mail, Lock, User, Store, Phone, AlertCircle } from 'lucide-react';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'SALON_OWNER' ? 'SALON_OWNER' : 'CUSTOMER';

  const { register } = useAuth();
  const [role, setRole] = useState(initialRole);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    salonName: '',
    city: 'Chennai',
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await register({
        ...formData,
        role
      });
      if (data.user.role === 'SALON_OWNER') {
        navigate('/owner/dashboard');
      } else {
        navigate('/explore');
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full bg-white p-8 sm:p-10 rounded-3xl border border-stone-200 shadow-soft-lg space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-stone-900 to-stone-950 text-amber-400 flex items-center justify-center mx-auto shadow-soft-sm font-bold border border-stone-800">
            <Scissors className="w-6 h-6 text-amber-400 stroke-[2.2]" />
          </div>
          <h2 className="text-2xl font-extrabold text-stone-900 font-display">
            Create an Account
          </h2>
          <p className="text-xs text-stone-500">
            Join LuxeSalon to book appointments or manage your salon business.
          </p>
        </div>

        {/* Role Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-stone-100 rounded-2xl border border-stone-200">
          <button
            type="button"
            onClick={() => setRole('CUSTOMER')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
              role === 'CUSTOMER'
                ? 'bg-white text-stone-900 shadow-soft-sm'
                : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            <User className="w-4 h-4" />
            Customer
          </button>

          <button
            type="button"
            onClick={() => setRole('SALON_OWNER')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
              role === 'SALON_OWNER'
                ? 'bg-white text-stone-900 shadow-soft-sm'
                : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            <Store className="w-4 h-4" />
            Salon Owner
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          <div>
            <label className="font-bold text-stone-700">
              {role === 'SALON_OWNER' ? 'Owner Full Name' : 'Your Full Name'}
            </label>
            <div className="mt-1 flex items-center gap-2 px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl">
              <User className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="e.g. Ramesh Kumar"
                className="w-full bg-transparent text-stone-900 focus:outline-none font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-stone-700">Email Address</label>
              <div className="mt-1 flex items-center gap-2 px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl">
                <Mail className="w-4 h-4 text-stone-400 shrink-0" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  placeholder="name@example.com"
                  className="w-full bg-transparent text-stone-900 focus:outline-none font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-stone-700">Phone Number</label>
              <div className="mt-1 flex items-center gap-2 px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl">
                <Phone className="w-4 h-4 text-stone-400 shrink-0" />
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  placeholder="+91 9840123456"
                  className="w-full bg-transparent text-stone-900 focus:outline-none font-semibold"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="font-bold text-stone-700">Password</label>
            <div className="mt-1 flex items-center gap-2 px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl">
              <Lock className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                type="password"
                required
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                placeholder="••••••••"
                className="w-full bg-transparent text-stone-900 focus:outline-none font-semibold"
              />
            </div>
          </div>

          {/* Salon Specific Fields */}
          {role === 'SALON_OWNER' && (
            <div className="pt-3 border-t border-stone-200 space-y-3">
              <div className="text-[11px] font-bold text-champagne-800 uppercase tracking-wider">
                Salon Business Details
              </div>

              <div>
                <label className="font-bold text-stone-700">Salon Name</label>
                <div className="mt-1 flex items-center gap-2 px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl">
                  <Store className="w-4 h-4 text-stone-400 shrink-0" />
                  <input
                    type="text"
                    required
                    value={formData.salonName}
                    onChange={e => setFormData({...formData, salonName: e.target.value})}
                    placeholder="e.g. Royal Crown Unisex Salon"
                    className="w-full bg-transparent text-stone-900 focus:outline-none font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700">City</label>
                  <select
                    value={formData.city}
                    onChange={e => setFormData({...formData, city: e.target.value})}
                    className="mt-1 w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 focus:outline-none font-semibold max-h-48"
                  >
                    <optgroup label="Tamil Nadu ">
                      <option value="Ariyalur">Ariyalur (அரியலூர்)</option>
                      <option value="Chengalpattu">Chengalpattu (செங்கல்பட்டு)</option>
                      <option value="Chennai">Chennai (சென்னை)</option>
                      <option value="Coimbatore">Coimbatore (கோயம்புத்தூர்)</option>
                      <option value="Cuddalore">Cuddalore (கடலூர்)</option>
                      <option value="Dharmapuri">Dharmapuri (தருமபுரி)</option>
                      <option value="Dindigul">Dindigul (திண்டுக்கல்)</option>
                      <option value="Erode">Erode (ஈரோடு)</option>
                      <option value="Kallakurichi">Kallakurichi (கள்ளக்குறிச்சி)</option>
                      <option value="Kanchipuram">Kanchipuram (காஞ்சிபுரம்)</option>
                      <option value="Kanyakumari">Kanyakumari / Nagercoil (கன்னியாகுமரி)</option>
                      <option value="Karur">Karur (கரூர்)</option>
                      <option value="Krishnagiri">Krishnagiri / Hosur (கிருஷ்ணகிரி / ஓசூர்)</option>
                      <option value="Madurai">Madurai (மதுரை)</option>
                      <option value="Mayiladuthurai">Mayiladuthurai (மயிலாடுதுறை)</option>
                      <option value="Nagapattinam">Nagapattinam (நாகப்பட்டினம்)</option>
                      <option value="Namakkal">Namakkal (நாமக்கல்)</option>
                      <option value="Nilgiris">Nilgiris / Ooty (நீலகிரி / ஊட்டி)</option>
                      <option value="Perambalur">Perambalur (பெரம்பலூர்)</option>
                      <option value="Pudukkottai">Pudukkottai (புதுக்கோட்டை)</option>
                      <option value="Ramanathapuram">Ramanathapuram (இராமநாதபுரம்)</option>
                      <option value="Ranipet">Ranipet (ராணிப்பேட்டை)</option>
                      <option value="Salem">Salem (சேலம்)</option>
                      <option value="Sivaganga">Sivaganga (சிவகங்கை)</option>
                      <option value="Tenkasi">Tenkasi (தென்காசி)</option>
                      <option value="Thanjavur">Thanjavur (தஞ்சாவூர்)</option>
                      <option value="Theni">Theni (தேனி)</option>
                      <option value="Thoothukudi">Thoothukudi / Tuticorin (தூத்துக்குடி)</option>
                      <option value="Tiruchirappalli">Tiruchirappalli / Trichy (திருச்சிராப்பள்ளி)</option>
                      <option value="Tirunelveli">Tirunelveli (திருநெல்வேலி)</option>
                      <option value="Tirupathur">Tirupathur (திருப்பத்தூர்)</option>
                      <option value="Tiruppur">Tiruppur (திருப்பூர்)</option>
                      <option value="Tiruvallur">Tiruvallur (திருவள்ளூர்)</option>
                      <option value="Tiruvannamalai">Tiruvannamalai (திருவண்ணாமலை)</option>
                      <option value="Tiruvarur">Tiruvarur (திருவாரூர்)</option>
                      <option value="Vellore">Vellore (வேலூர்)</option>
                      <option value="Viluppuram">Viluppuram (விழுப்புரம்)</option>
                      <option value="Virudhunagar">Virudhunagar (விருதுநகர்)</option>
                      <option value="Puducherry">Puducherry / Pondy (புதுச்சேரி)</option>
                    </optgroup>
                    <optgroup label="Other Metros (பிற முக்கிய நகரங்கள்)">
                      <option value="Bangalore">Bangalore (பெங்களூரு)</option>
                      <option value="Hyderabad">Hyderabad (ஹைதராபாத்)</option>
                      <option value="Kochi">Kochi (கொச்சி)</option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-stone-700">Address Locality</label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    placeholder="e.g. 100ft Road, Anna Nagar"
                    className="mt-1 w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 focus:outline-none font-semibold"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full luxury-btn-primary py-3.5 rounded-full text-xs font-bold shadow-soft-sm disabled:opacity-50 mt-4"
          >
            {loading ? 'Creating Account...' : role === 'SALON_OWNER' ? 'Register Salon & Launch' : 'Create Customer Account'}
          </button>
        </form>

        <div className="text-center text-xs text-stone-500">
          Already registered?{' '}
          <Link to="/login" className="text-stone-900 font-bold hover:underline">
            Sign In Here
          </Link>
        </div>

      </div>
    </div>
  );
}

const http = require('http');

function post(path, body, token) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    }, res => {
      let resBody = '';
      res.on('data', chunk => resBody += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(resBody) });
        } catch (e) {
          resolve({ status: res.statusCode, text: resBody });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function get(path, token) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path,
      method: 'GET',
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    }, res => {
      let resBody = '';
      res.on('data', chunk => resBody += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(resBody) });
        } catch (e) {
          resolve({ status: res.statusCode, text: resBody });
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function runTests() {
  console.log('Testing Salon Platform API...');
  
  // 1. Health check
  const health = await get('/api/health');
  console.log('1. Health check status:', health.status, health.data.status);

  // 2. Customer Login
  const customerLogin = await post('/api/auth/login', {
    email: 'customer@demo.com',
    password: 'customer123'
  });
  console.log('2. Customer login:', customerLogin.status, customerLogin.data.user.name, customerLogin.data.user.role);
  const token = customerLogin.data.token;

  // 3. Salons List
  const salonsRes = await get('/api/salons');
  console.log('3. Salons count:', salonsRes.data.count, 'Salons loaded');
  const testSalon = salonsRes.data.salons[0];

  // 4. Stylists & Slots
  const salonDetail = await get(`/api/salons/${testSalon.id}`);
  console.log('salonDetail raw response:', JSON.stringify(salonDetail.data));
  const testStylist = salonDetail.data.stylists ? salonDetail.data.stylists[0] : null;
  const testService = salonDetail.data.services ? salonDetail.data.services[0] : null;
  console.log('4. Testing Salon:', testSalon.name, '| Stylist:', testStylist?.name, '| Service:', testService?.name);

  // 5. Test Double-Booking Concurrency
  console.log('\n--- SIMULATING DOUBLE-BOOKING CONCURRENCY ---');
  const testDate = '2026-10-' + String(Math.floor(10 + Math.random() * 18));
  const testTime = '10:00';

  console.log(`Firing 2 SIMULTANEOUS booking requests for Stylist ${testStylist.name} at ${testDate} ${testTime}...`);
  const [res1, res2] = await Promise.all([
    post('/api/bookings', {
      salonId: testSalon.id,
      stylistId: testStylist.id,
      serviceId: testService.id,
      bookingDate: testDate,
      startTime: testTime,
      notes: 'Customer 1 Booking attempt'
    }, token),
    post('/api/bookings', {
      salonId: testSalon.id,
      stylistId: testStylist.id,
      serviceId: testService.id,
      bookingDate: testDate,
      startTime: testTime,
      notes: 'Customer 2 Booking attempt'
    }, token)
  ]);

  console.log('Request 1 Result:', res1.status, res1.data.success ? 'SUCCESS (Booking Created: ' + res1.data.booking.booking_number + ')' : res1.data.message);
  console.log('Request 2 Result:', res2.status, res2.data.success ? 'SUCCESS (Booking Created: ' + res2.data.booking.booking_number + ')' : res2.data.message);

  const oneSucceeded = (res1.data.success && !res2.data.success) || (!res1.data.success && res2.data.success);
  if (oneSucceeded) {
    console.log('\n✅ DOUBLE-BOOKING PREVENTION TEST PASSED: Exactly 1 reservation succeeded, and the conflicting request was rejected safely!');
  } else {
    console.log('\n❌ Concurrency check unexpected result');
  }
}

runTests().catch(console.error);

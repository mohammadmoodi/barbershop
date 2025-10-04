require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { format, isValid, parseISO, addMinutes, isBefore, isAfter, set } = require('date-fns');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

// Basic config
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------------------------
// File-based DB helpers
// ---------------------------
const dataDir = path.join(__dirname, 'data');
const usersFile = path.join(dataDir, 'users.json');
const appointmentsFile = path.join(dataDir, 'appointments.json');
const barbersFile = path.join(dataDir, 'barbers.json');

async function ensureFilesExist() {
  await fs.mkdir(dataDir, { recursive: true });
  const seeds = [
    [usersFile, []],
    [appointmentsFile, []],
    [barbersFile, [
      {
        id: 'barber-1',
        name: 'John Smith',
        rating: 4.5,
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=256&auto=format&fit=crop',
        services: ['Haircut', 'Shave', 'Beard Trim']
      },
      {
        id: 'barber-2',
        name: 'Lisa Wong',
        rating: 4.8,
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=256&auto=format&fit=crop',
        services: ['Haircut', 'Beard Trim']
      },
      {
        id: 'barber-3',
        name: 'Mike Johnson',
        rating: 4.6,
        avatar: 'https://images.unsplash.com/photo-1544006659-f0b21884ce1d?q=80&w=256&auto=format&fit=crop',
        services: ['Haircut', 'Shave']
      }
    ]]
  ];
  for (const [file, seed] of seeds) {
    try {
      await fs.access(file);
    } catch {
      await fs.writeFile(file, JSON.stringify(seed, null, 2));
    }
  }
}

async function readJson(filePath) {
  const data = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(data || '[]');
}

async function writeJson(filePath, value) {
  await fs.writeFile(filePath, JSON.stringify(value, null, 2));
}

function createToken(user) {
  const payload = { id: user.id, name: user.name, email: user.email, phone: user.phone };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.substring(7) : undefined;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// ---------------------------
// Auth endpoints
// ---------------------------
app.post('/api/auth/register', async (req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (!name || !(email || phone) || !password) {
    return res.status(400).json({ error: 'Name, password and email or phone required' });
  }
  const users = await readJson(usersFile);
  const exists = users.find(
    (u) => (email && u.email && u.email.toLowerCase() === String(email).toLowerCase()) || (phone && u.phone === phone)
  );
  if (exists) return res.status(409).json({ error: 'User already exists' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: uuidv4(),
    name,
    email: email || null,
    phone: phone || null,
    passwordHash,
    createdAt: new Date().toISOString()
  };
  users.push(user);
  await writeJson(usersFile, users);

  const token = createToken(user);
  return res.json({ token, user: { id: user.id, name: user.name, email: user.email, phone: user.phone } });
});

app.post('/api/auth/login', async (req, res) => {
  const { identifier, password } = req.body || {};
  if (!identifier || !password) return res.status(400).json({ error: 'Identifier and password required' });
  const users = await readJson(usersFile);
  const user = users.find(
    (u) => (u.email && u.email.toLowerCase() === String(identifier).toLowerCase()) || (u.phone && u.phone === identifier)
  );
  if (!user) return res.status(404).json({ error: 'User not found' });
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return res.status(401).json({ error: 'Invalid credentials' });
  const token = createToken(user);
  return res.json({ token, user: { id: user.id, name: user.name, email: user.email, phone: user.phone } });
});

app.get('/api/auth/me', authMiddleware, async (req, res) => {
  return res.json({ user: req.user });
});

// ---------------------------
// Barbers and availability
// ---------------------------
app.get('/api/barbers', async (req, res) => {
  const barbers = await readJson(barbersFile);
  res.json({ barbers });
});

// Working hours and slot configuration
const SLOT_MINUTES = 30;
const WORKING_HOURS = { startHour: 9, endHour: 17 }; // 9:00 -> 17:00
const SERVICE_DURATIONS = {
  Haircut: 60,
  Shave: 30,
  'Beard Trim': 30
};

function generateDailySlots(date) {
  const base = set(new Date(date), { hours: WORKING_HOURS.startHour, minutes: 0, seconds: 0, milliseconds: 0 });
  const end = set(new Date(date), { hours: WORKING_HOURS.endHour, minutes: 0, seconds: 0, milliseconds: 0 });
  const slots = [];
  let cursor = base;
  while (isBefore(cursor, end)) {
    slots.push(cursor);
    cursor = addMinutes(cursor, SLOT_MINUTES);
  }
  return slots;
}

app.get('/api/availability', async (req, res) => {
  const { barberId, date, service } = req.query;
  if (!barberId || !date) return res.status(400).json({ error: 'barberId and date are required' });
  const serviceMinutes = SERVICE_DURATIONS[service] || 30;

  const appts = await readJson(appointmentsFile);
  const dayAppointments = appts.filter((a) => a.barberId === barberId && a.date === date);

  const occupied = dayAppointments.map((a) => ({
    start: parseISO(`${a.date}T${a.time}:00.000Z`),
    duration: a.durationMinutes
  }));

  const slots = generateDailySlots(date);
  const available = slots.filter((slot) => {
    // ensure slot + service fits before end of day
    const slotEnd = addMinutes(slot, serviceMinutes);
    const dayEnd = set(new Date(date), { hours: WORKING_HOURS.endHour, minutes: 0, seconds: 0, milliseconds: 0 });
    if (isAfter(slotEnd, dayEnd)) return false;

    // exclude conflicts
    for (const occ of occupied) {
      const occEnd = addMinutes(occ.start, occ.duration);
      const overlap = isBefore(slot, occEnd) && isAfter(slotEnd, occ.start);
      if (overlap) return false;
    }
    return true;
  });

  const result = available.map((d) => format(d, 'HH:mm'));
  res.json({ date, barberId, service, slots: result });
});

// ---------------------------
// Appointments
// ---------------------------
app.get('/api/appointments', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const appts = await readJson(appointmentsFile);
  const mine = appts.filter((a) => a.userId === userId).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  res.json({ appointments: mine });
});

app.post('/api/appointments', authMiddleware, async (req, res) => {
  const { barberId, date, time, service } = req.body || {};
  if (!barberId || !date || !time || !service) {
    return res.status(400).json({ error: 'barberId, date, time, service required' });
  }
  const durationMinutes = SERVICE_DURATIONS[service] || 30;

  // validate date/time
  const dt = parseISO(`${date}T${time}:00.000Z`);
  if (!isValid(dt)) return res.status(400).json({ error: 'Invalid date/time' });

  // Check availability
  const appts = await readJson(appointmentsFile);
  const dayAppointments = appts.filter((a) => a.barberId === barberId && a.date === date);
  const slotStart = dt;
  const slotEnd = addMinutes(slotStart, durationMinutes);
  const conflict = dayAppointments.some((a) => {
    const occStart = parseISO(`${a.date}T${a.time}:00.000Z`);
    const occEnd = addMinutes(occStart, a.durationMinutes);
    return isBefore(slotStart, occEnd) && isAfter(slotEnd, occStart);
  });
  if (conflict) return res.status(409).json({ error: 'Time slot no longer available' });

  const appointment = {
    id: uuidv4(),
    userId: req.user.id,
    barberId,
    date,
    time,
    service,
    durationMinutes,
    createdAt: new Date().toISOString()
  };
  appts.push(appointment);
  await writeJson(appointmentsFile, appts);
  res.status(201).json({ appointment });
});

// ---------------------------
// Fallback to SPA pages
// ---------------------------
app.get('/booking', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'booking.html'));
});

// Root falls back to index.html served statically

// Start server
ensureFilesExist().then(() => {
  app.listen(PORT, () => {
    console.log(`BarberPro server running on http://localhost:${PORT}`);
  });
});

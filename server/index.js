import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 5000;
const JWT_SECRET = 'your-secret-key-change-in-production';

app.use(cors());
app.use(bodyParser.json());

// In-memory data storage (replace with database in production)
const users = [];
const appointments = [];

// Mock barbers data
const barbers = [
  {
    id: 1,
    name: 'John Smith',
    rating: 4.5,
    image: 'https://i.pravatar.cc/150?img=12',
    specialties: ['Haircut', 'Beard Trim']
  },
  {
    id: 2,
    name: 'Lisa Wong',
    rating: 4.8,
    image: 'https://i.pravatar.cc/150?img=47',
    specialties: ['Haircut', 'Shave', 'Beard Trim']
  },
  {
    id: 3,
    name: 'Mike Johnson',
    rating: 4.6,
    image: 'https://i.pravatar.cc/150?img=33',
    specialties: ['Haircut', 'Shave']
  }
];

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, phone, password, name } = req.body;

    // Check if user already exists
    const existingUser = users.find(u => u.email === email || u.phone === phone);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = {
      id: users.length + 1,
      email,
      phone,
      password: hashedPassword,
      name,
      createdAt: new Date()
    };

    users.push(user);

    // Generate token
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { identifier, password } = req.body; // identifier can be email or phone

    // Find user
    const user = users.find(u => u.email === identifier || u.phone === identifier);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Reset password
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { identifier } = req.body;

    const user = users.find(u => u.email === identifier || u.phone === identifier);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // In production, send reset email/SMS
    res.json({ message: 'Password reset instructions sent' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get barbers
app.get('/api/barbers', (req, res) => {
  res.json(barbers);
});

// Get available time slots
app.get('/api/availability', (req, res) => {
  const { date, barberId } = req.query;
  
  // Generate sample time slots
  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'
  ];

  res.json(timeSlots);
});

// Create appointment
app.post('/api/appointments', authenticateToken, (req, res) => {
  try {
    const { service, date, time, barberId } = req.body;

    const appointment = {
      id: appointments.length + 1,
      userId: req.user.id,
      service,
      date,
      time,
      barberId,
      status: 'confirmed',
      createdAt: new Date()
    };

    appointments.push(appointment);

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user appointments
app.get('/api/appointments', authenticateToken, (req, res) => {
  const userAppointments = appointments.filter(a => a.userId === req.user.id);
  res.json(userAppointments);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

# Quick Start Guide

## 🚀 Getting Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Application
```bash
npm run dev
```

This starts both:
- Backend API server on `http://localhost:5000`
- Frontend React app on `http://localhost:3000`

### 3. Open in Browser
Navigate to: `http://localhost:3000`

---

## 📱 Using the Application

### First Time User
1. Click "Create New Account"
2. Fill in your details:
   - Full name
   - Email address
   - Phone number
   - Password (minimum 6 characters)
3. Click "Create Account"

### Booking an Appointment
1. **Choose Service**: Select Haircut, Shave, or Beard Trim
2. **Select Date & Time**: 
   - Pick a date from the calendar
   - Choose an available time slot
3. **Choose Barber**: Select from available barbers
4. **Confirm**: Click "Confirm Appointment"

### Existing User
1. Enter your email or phone number
2. Enter your password
3. Click "Log in"

---

## 🛠️ Troubleshooting

### Port Already in Use
If port 3000 or 5000 is already in use:

**Backend (port 5000):**
Edit `server/index.js` and change:
```javascript
const PORT = 5000; // Change to another port
```

**Frontend (port 3000):**
Edit `vite.config.js` and change:
```javascript
server: {
  port: 3000, // Change to another port
}
```

### Dependencies Not Installing
Try:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Build Errors
Make sure you have Node.js version 16 or higher:
```bash
node --version
```

---

## 📋 Test Credentials

For testing, create a new account with any credentials.
The app uses in-memory storage, so data resets on server restart.

---

## 🎨 Features to Try

- ✅ Register a new account
- ✅ Login with your credentials
- ✅ Select different services
- ✅ Choose different barbers
- ✅ Pick various dates and times
- ✅ Book multiple appointments
- ✅ Try the password reset flow

---

## 📞 Need Help?

Check the full README.md for:
- Complete API documentation
- Project structure details
- Development guidelines
- Future enhancements

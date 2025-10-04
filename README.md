# BarberPro - Barbershop Appointment Booking System

A modern, responsive web application for booking barbershop appointments. Built with React, Express, and a beautiful UI inspired by contemporary design principles.

## Features

### 🔐 Authentication
- User registration with email and phone
- Secure login system
- Password reset functionality
- JWT-based authentication

### 💈 Booking System
- Choose from multiple services (Haircut, Shave, Beard Trim)
- Select preferred date and time
- View available barbers with ratings
- Real-time appointment confirmation

### 👨‍💼 Barbers
- Multiple barbers with profile pictures
- Rating system (out of 5 stars)
- Specialties for each barber

## Tech Stack

**Frontend:**
- React 18
- React Router DOM
- Vite (build tool)
- Modern CSS with responsive design

**Backend:**
- Node.js
- Express
- JWT for authentication
- bcryptjs for password hashing

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

This will start both the backend server (port 5000) and the frontend development server (port 3000).

3. Open your browser and navigate to:
```
http://localhost:3000
```

### Running Separately

To run backend and frontend separately:

**Backend:**
```bash
npm run server
```

**Frontend:**
```bash
npm run client
```

## Project Structure

```
barberpro-booking/
├── server/
│   └── index.js          # Express server with API routes
├── src/
│   ├── pages/
│   │   ├── Login.jsx     # Login page
│   │   ├── Register.jsx  # Registration page
│   │   ├── ResetPassword.jsx
│   │   └── Booking.jsx   # Main booking interface
│   ├── styles/
│   │   ├── Auth.css      # Authentication pages styling
│   │   └── Booking.css   # Booking page styling
│   ├── App.jsx           # Main app component with routing
│   ├── App.css
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── index.html
├── vite.config.js
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/reset-password` - Reset password

### Barbers
- `GET /api/barbers` - Get all barbers

### Appointments
- `POST /api/appointments` - Create new appointment (requires auth)
- `GET /api/appointments` - Get user appointments (requires auth)
- `GET /api/availability` - Get available time slots

## Features in Detail

### User Registration
- Full name, email, and phone number required
- Password confirmation
- Minimum 6 characters for password
- Automatic login after registration

### Login System
- Login with email or phone number
- Secure password authentication
- Persistent sessions with JWT tokens

### Appointment Booking
1. Select service type (Haircut, Shave, or Beard Trim)
2. Choose date and time from available slots
3. Select preferred barber from the list
4. Confirm appointment with one click
5. Receive instant confirmation

### Barber Profiles
- Professional photos
- Star ratings based on customer reviews
- Service specialties

## Design Highlights

- **Modern UI**: Clean, minimalist design with focus on usability
- **Responsive**: Works seamlessly on desktop, tablet, and mobile devices
- **Accessible**: Clear typography and intuitive navigation
- **Professional**: Black and white color scheme with elegant serif headings
- **Interactive**: Smooth transitions and hover effects

## Security

- Passwords are hashed using bcryptjs
- JWT tokens for secure authentication
- Protected API routes requiring authentication
- CORS enabled for cross-origin requests

## Future Enhancements

- Database integration (PostgreSQL/MongoDB)
- Email/SMS notifications
- Appointment history and management
- Barber availability calendar
- Admin dashboard
- Payment integration
- Customer reviews and ratings
- Service duration and pricing
- Multi-location support
- Push notifications

## Development Notes

This application uses in-memory storage for demonstration purposes. For production use:
- Implement a proper database (PostgreSQL, MongoDB, etc.)
- Add environment variables for sensitive data
- Implement proper error logging
- Add rate limiting for API endpoints
- Set up proper session management
- Add data validation and sanitization
- Implement email/SMS services for notifications

## License

MIT

## Author

Built with ❤️ for modern barbershops

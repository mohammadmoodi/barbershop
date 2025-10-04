import React, { useState, useEffect } from 'react';
import '../styles/Booking.css';

function Booking({ onLogout }) {
  const [barbers, setBarbers] = useState([]);
  const [selectedService, setSelectedService] = useState('Haircut');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedBarber, setSelectedBarber] = useState(null);
  const [timeSlots, setTimeSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const services = ['Haircut', 'Shave', 'Beard Trim'];

  useEffect(() => {
    fetchBarbers();
  }, []);

  useEffect(() => {
    if (selectedDate && selectedBarber) {
      fetchTimeSlots();
    }
  }, [selectedDate, selectedBarber]);

  const fetchBarbers = async () => {
    try {
      const response = await fetch('/api/barbers');
      const data = await response.json();
      setBarbers(data);
    } catch (error) {
      console.error('Error fetching barbers:', error);
    }
  };

  const fetchTimeSlots = async () => {
    try {
      const response = await fetch(`/api/availability?date=${selectedDate}&barberId=${selectedBarber}`);
      const data = await response.json();
      setTimeSlots(data);
    } catch (error) {
      console.error('Error fetching time slots:', error);
    }
  };

  const handleConfirmAppointment = async () => {
    if (!selectedService || !selectedDate || !selectedTime || !selectedBarber) {
      setMessage('Please select all required fields');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          service: selectedService,
          date: selectedDate,
          time: selectedTime,
          barberId: selectedBarber
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('✓ Appointment confirmed successfully!');
        // Reset form
        setSelectedDate('');
        setSelectedTime('');
        setSelectedBarber(null);
      } else {
        setMessage(data.message || 'Booking failed');
      }
    } catch (error) {
      setMessage('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  return (
    <div className="booking-container">
      <header className="booking-header">
        <div className="logo">
          <span className="logo-icon">✂</span>
          <span className="logo-text">BarberPro</span>
        </div>
        <h1 className="page-title">Appointment Booking</h1>
      </header>

      <div className="booking-content">
        {message && (
          <div className={`message ${message.includes('✓') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}

        <section className="booking-section">
          <h2 className="section-title">Choose Service</h2>
          <div className="service-buttons">
            {services.map((service) => (
              <button
                key={service}
                className={`service-button ${selectedService === service ? 'active' : ''}`}
                onClick={() => setSelectedService(service)}
              >
                {service}
              </button>
            ))}
          </div>
        </section>

        <section className="booking-section">
          <h2 className="section-title">Select Date & Time</h2>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            min={getTodayDate()}
            className="date-input"
            placeholder="YYYY-MM-DD"
          />
          
          {selectedDate && selectedBarber && timeSlots.length > 0 && (
            <div className="time-slots">
              {timeSlots.map((time) => (
                <button
                  key={time}
                  className={`time-slot ${selectedTime === time ? 'active' : ''}`}
                  onClick={() => setSelectedTime(time)}
                >
                  {time}
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="booking-section">
          <h2 className="section-title">Available Barbers</h2>
          <div className="barbers-list">
            {barbers.map((barber) => (
              <div
                key={barber.id}
                className={`barber-card ${selectedBarber === barber.id ? 'selected' : ''}`}
                onClick={() => setSelectedBarber(barber.id)}
              >
                <img 
                  src={barber.image} 
                  alt={barber.name} 
                  className="barber-image"
                />
                <div className="barber-info">
                  <h3 className="barber-name">{barber.name}</h3>
                  <div className="barber-rating">
                    <span className="star">⭐</span>
                    <span className="rating-value">Rating: {barber.rating}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <button
          className="confirm-button"
          onClick={handleConfirmAppointment}
          disabled={loading || !selectedService || !selectedDate || !selectedTime || !selectedBarber}
        >
          {loading ? 'Confirming...' : 'Confirm Appointment'}
        </button>
      </div>
    </div>
  );
}

export default Booking;

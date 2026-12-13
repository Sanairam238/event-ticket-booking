
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api";

interface Event {
  id: string;
  code: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  date: string;
  price: number;
  totalSeats: number;
  availableSeats: number;
}

interface Booking {
  id: string;
  quantity: number;
  ticketPrice: number;
  status: string;
  event: Event;
}

interface EventForm {
  code: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  date: string;
  price: string;
  totalSeats: string;
}

const emptyForm: EventForm = {
  code: "",
  name: "",
  description: "",
  venue: "",
  category: "",
  date: "",
  price: "",
  totalSeats: "",
};

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [isRegister, setIsRegister] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [page, setPage] = useState("events");
  const [search, setSearch] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [eventForm, setEventForm] = useState<EventForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const headers = { Authorization: `Bearer ${token}` };

  const loadEvents = async () => {
    try {
      const response = await axios.get(`${API}/events`);
      setEvents(response.data.events);
    } catch {
      setMessage("Could not load events. Check that the backend is running.");
    }
  };

  const loadBookings = async () => {
    try {
      const response = await axios.get(`${API}/bookings/me`, { headers });
      setBookings(response.data.bookings);
    } catch {
      setMessage("Could not load bookings.");
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
      loadBookings();
    } else {
      localStorage.removeItem("token");
      setUser(null);
    }
  }, [token]);

  const authenticate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    try {
      const endpoint = isRegister ? "register" : "login";
      const payload = isRegister
        ? { name, email, password }
        : { email, password };

      const response = await axios.post(`${API}/auth/${endpoint}`, payload);

      if (isRegister) {
        setMessage("Registration successful. Please log in.");
        setIsRegister(false);
        return;
      }

      setToken(response.data.token);
      setUser(response.data.user);
      setMessage("Login successful!");
      setPage("events");
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Authentication failed.");
    }
  };

  const bookEvent = async (eventId: string) => {
    const quantity = Number(prompt("How many tickets do you want?"));
    if (!Number.isInteger(quantity) || quantity <= 0) return;

    try {
      await axios.post(`${API}/bookings`, { eventId, quantity }, { headers });
      setMessage("Tickets booked successfully!");
      await loadEvents();
      await loadBookings();
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Booking failed.");
    }
  };

  const cancelBooking = async (bookingId: string) => {
    try {
      await axios.delete(`${API}/bookings/${bookingId}`, { headers });
      setMessage("Booking cancelled successfully!");
      await loadBookings();
      await loadEvents();
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Cancellation failed.");
    }
  };

  const saveEvent = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      ...eventForm,
      price: Number(eventForm.price),
      totalSeats: Number(eventForm.totalSeats),
      date: new Date(eventForm.date).toISOString(),
    };

    try {
      if (editingId) {
        await axios.put(`${API}/events/${editingId}`, payload, { headers });
        setMessage("Event updated successfully!");
      } else {
        await axios.post(`${API}/events`, payload, { headers });
        setMessage("Event created successfully!");
      }

      setEventForm(emptyForm);
      setEditingId(null);
      await loadEvents();
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Could not save event.");
    }
  };

  const startEdit = (event: Event) => {
    setEditingId(event.id);
    setEventForm({
      code: event.code,
      name: event.name,
      description: event.description,
      venue: event.venue,
      category: event.category,
      date: new Date(event.date).toISOString().slice(0, 16),
      price: String(event.price),
      totalSeats: String(event.totalSeats),
    });
    window.scrollTo(0, 0);
  };

  const deleteEvent = async (eventId: string) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;

    try {
      await axios.delete(`${API}/events/${eventId}`, { headers });
      setMessage("Event deleted successfully!");
      await loadEvents();
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Could not delete event.");
    }
  };

  const addSeats = async (eventId: string) => {
    const seats = Number(prompt("How many additional seats?"));
    if (!Number.isInteger(seats) || seats <= 0) return;

    try {
      await axios.post(`${API}/events/${eventId}/seats`, { seats }, { headers });
      setMessage("Seats added successfully!");
      await loadEvents();
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Could not add seats.");
    }
  };

  const filteredEvents = events.filter((event) =>
    `${event.name} ${event.venue} ${event.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const logout = () => {
    setToken("");
    setUser(null);
    setPage("events");
    setMessage("Logged out successfully.");
  };

  return (
    <div className="app">
      <header>
        <h1>Ticket<span>Ease</span></h1>
        <nav>
          <button onClick={() => setPage("events")}>Events</button>

          {token && (
            <button onClick={() => { setPage("bookings"); loadBookings(); }}>
              My Bookings
            </button>
          )}

          {user?.role === "ADMIN" && (
            <button onClick={() => setPage("admin")}>Admin Dashboard</button>
          )}

          {!token ? (
            <button onClick={() => setPage("auth")}>Login</button>
          ) : (
            <button onClick={logout}>Logout</button>
          )}
        </nav>
      </header>

      <main>
        {message && <p className="message">{message}</p>}

        {page === "auth" && (
          <section className="auth-card">
            <h2>{isRegister ? "Create Account" : "Welcome Back"}</h2>
            <form onSubmit={authenticate}>
              {isRegister && (
                <input
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              )}
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="submit">
                {isRegister ? "Register" : "Login"}
              </button>
            </form>
            <button className="link" onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? "Already have an account? Login" : "Create an account"}
            </button>
          </section>
        )}

        {page === "events" && (
          <section>
            <div className="hero">
              <p className="eyebrow">DISCOVER EXPERIENCES</p>
              <h2>Find your next<br />great experience.</h2>
              <p>Explore events and book your tickets with ease.</p>
            </div>

            <input
              className="search"
              placeholder="Search events, venues or categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="event-grid">
              {filteredEvents.map((event) => (
                <article className="event-card" key={event.id}>
                  <div className="event-banner">🎟️</div>
                  <div className="event-info">
                    <span className="category">{event.category}</span>
                    <h3>{event.name}</h3>
                    <p>{event.description}</p>
                    <p>📍 {event.venue}</p>
                    <p>📅 {new Date(event.date).toLocaleDateString()}</p>
                    <p>₹{event.price} · {event.availableSeats} seats left</p>
                    <button
                      disabled={!token || event.availableSeats <= 0}
                      onClick={() => bookEvent(event.id)}
                    >
                      {!token ? "Login to Book" : "Book Tickets"}
                    </button>
                  </div>
                </article>
              ))}
              {filteredEvents.length === 0 && <p>No events found.</p>}
            </div>
          </section>
        )}

        {page === "bookings" && (
          <section>
            <h2>My Bookings</h2>
            <div className="event-grid">
              {bookings.map((booking) => (
                <article className="event-card" key={booking.id}>
                  <div className="event-info">
                    <h3>{booking.event?.name || "Event"}</h3>
                    <p>Tickets: {booking.quantity}</p>
                    <p>Price per ticket: ₹{booking.ticketPrice}</p>
                    <p>Status: {booking.status}</p>
                    {booking.status === "CONFIRMED" && (
                      <button onClick={() => cancelBooking(booking.id)}>
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </article>
              ))}
              {bookings.length === 0 && <p>You have no bookings yet.</p>}
            </div>
          </section>
        )}

        {page === "admin" && user?.role === "ADMIN" && (
          <section>
            <h2>Admin Dashboard</h2>
            <p>Create and manage your events.</p>

            <form className="auth-card" onSubmit={saveEvent}>
              <h3>{editingId ? "Edit Event" : "Create New Event"}</h3>

              <input placeholder="Event code" value={eventForm.code}
                onChange={(e) => setEventForm({ ...eventForm, code: e.target.value })} required />
              <input placeholder="Event name" value={eventForm.name}
                onChange={(e) => setEventForm({ ...eventForm, name: e.target.value })} required />
              <input placeholder="Description" value={eventForm.description}
                onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} required />
              <input placeholder="Venue" value={eventForm.venue}
                onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })} required />
              <input placeholder="Category" value={eventForm.category}
                onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })} required />
              <label>Event date and time</label>
              <input type="datetime-local" value={eventForm.date}
                onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} required />
              <input type="number" min="0" step="0.01" placeholder="Ticket price"
                value={eventForm.price}
                onChange={(e) => setEventForm({ ...eventForm, price: e.target.value })} required />
              <input type="number" min="1" step="1" placeholder="Total seats"
                value={eventForm.totalSeats}
                onChange={(e) => setEventForm({ ...eventForm, totalSeats: e.target.value })} required />

              <button type="submit">{editingId ? "Update Event" : "Create Event"}</button>
              {editingId && (
                <button type="button" onClick={() => {
                  setEditingId(null);
                  setEventForm(emptyForm);
                }}>
                  Cancel Edit
                </button>
              )}
            </form>

            <h3>Manage Events</h3>
            <div className="event-grid">
              {events.map((event) => (
                <article className="event-card" key={event.id}>
                  <div className="event-info">
                    <h3>{event.name}</h3>
                    <p>{event.code}</p>
                    <p>{event.venue}</p>
                    <p>₹{event.price}</p>
                    <p>{event.availableSeats} / {event.totalSeats} seats available</p>
                    <button onClick={() => startEdit(event)}>Edit</button>
                    <button onClick={() => addSeats(event.id)}>Add Seats</button>
                    <button onClick={() => deleteEvent(event.id)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer>TicketEase · Event Ticket Booking System</footer>
    </div>
  );
}

export default App;

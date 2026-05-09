import React, { useState, useEffect } from "react";
import { getEvents, getUserBookings } from "../services/api";
import EventModal from "../components/EventModal";
import "./PageStyles.css";

const CATEGORY_COLORS = {
  Technology: "#7928ca",
  Hackathon: "#ff0080",
  Cultural: "#ffa500",
  Workshop: "#00b8ff",
  Sports: "#00ff88",
  General: "#888",
};

const Dashboard = ({ user, onLogout, onSelectEvent }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeModal, setActiveModal] = useState(null); // event object
  const [filterCategory, setFilterCategory] = useState("All");
  const [myBookings, setMyBookings] = useState([]);
  const [view, setView] = useState("events"); // "events" | "tickets"
  const [mapVenue, setMapVenue] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await getEvents();
      if (data.success) setEvents(data.data);
      else setError("Failed to load events.");

      if (user?.id) {
        const bookRes = await getUserBookings(user.id);
        if (bookRes.success) setMyBookings(bookRes.data);
      }
    } catch {
      setError("Could not connect to server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const categories = ["All", ...Array.from(new Set(events.map((e) => e.category)))];
  const filtered = filterCategory === "All" ? events : events.filter((e) => e.category === filterCategory);

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  const formatTime = (d) =>
    new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  const getSlotsLabel = (available, total) => {
    const pct = (available / total) * 100;
    if (available === 0) return { text: "Sold Out", color: "#ff3366" };
    if (pct <= 20) return { text: "Almost Full", color: "#ffa500" };
    return { text: `${available} Slots Left`, color: "#00ff88" };
  };

  return (
    <div className="dashboard-page">
      {/* Background */}
      <div className="dash-bg">
        <div className="blob b1" />
        <div className="blob b2" />
      </div>

      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <span>🎟️</span>
          <span>Campus<span className="grad-text">Tix</span></span>
        </div>
        <div className="nav-right">
          <div className="user-pill">
            <span className="user-avatar">{user?.name?.charAt(0).toUpperCase()}</span>
            <span className="user-name">{user?.name}</span>
          </div>
          <button id="logout-btn" className="btn-ghost" onClick={onLogout}>
            Logout
          </button>
        </div>
      </nav>

      {/* Hero Banner */}
      <div className="hero-banner">
        <div className="hero-content">
          <div className="hero-badge">🏛️ Organized by IT Department</div>
          <h1 className="hero-title">Welcome, <span className="grad-text">{user?.name?.split(' ')[0]}</span></h1>
          <p className="hero-sub">Discover, register, and attend exciting events organized by your department</p>
        </div>
        <div className="hero-stats">
          <div className="stat-pill">
            <span className="stat-num">{events.length}</span>
            <span className="stat-label">Events</span>
          </div>
          <div className="stat-pill">
            <span className="stat-num">{myBookings.length}</span>
            <span className="stat-label">My Tickets</span>
          </div>
        </div>
      </div>

      {/* View Toggle */}
      <div className="view-toggle">
        <button className={`view-btn ${view === "events" ? "active" : ""}`} onClick={() => setView("events")}>Explore Events</button>
        <button className={`view-btn ${view === "tickets" ? "active" : ""}`} onClick={() => setView("tickets")}>
          My Tickets {myBookings.length > 0 && <span className="count-badge">{myBookings.length}</span>}
        </button>
      </div>

      {/* Campus Map Section */}
      {view === "events" && (
        <div className="map-section animate-fade-in">
          <div className="section-header">
            <h3>📍 Venue Explorer</h3>
            <p>Explore event locations across the campus</p>
          </div>
          <div className="map-glass-card">
            <iframe
              title="Venue Map"
              width="100%"
              height="350"
              frameBorder="0"
              style={{ border: 0, borderRadius: '15px' }}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(mapVenue || "Pune Institute of Computer Technology")}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              allowFullScreen
            ></iframe>
            {!mapVenue && <div className="map-overlay-hint">Select an event to see its location</div>}
          </div>
        </div>
      )}

      {/* Category Filter */}
      {view === "events" && (
        <div className="filter-bar">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`filter-chip ${filterCategory === cat ? "active" : ""}`}
              onClick={() => setFilterCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Main content */}
      <main className="events-main">
        {loading ? (
          <div className="loading-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="event-card skeleton-card" />
            ))}
          </div>
        ) : error ? (
          <div className="error-box">
            <span>⚠️</span>
            <p>{error}</p>
            <button className="btn-outline" onClick={fetchData}>Retry</button>
          </div>
        ) : view === "tickets" ? (
          <div className="tickets-section">
            {myBookings.length === 0 ? (
              <div className="empty-state">
                <span>🎫</span>
                <p>You haven't booked any tickets yet.</p>
                <button className="btn-primary" onClick={() => setView("events")}>Find Events</button>
              </div>
            ) : (
              <div className="tickets-list">
                {myBookings.map((book) => (
                  <div key={book.id} className="ticket-item-card">
                    <div className="ticket-left">
                      <div className="ticket-event-emoji">{book.event.imageEmoji}</div>
                      <div className="ticket-details">
                        <h3>{book.event.name}</h3>
                        <p>📍 {book.event.venue}</p>
                        <p>📅 {formatDate(book.event.startDate)} at {formatTime(book.event.startDate)}</p>
                      </div>
                    </div>
                    <div className="ticket-right">
                      <div className="ticket-meta">
                        <span className={`payment-status ${book.paymentStatus}`}>{book.paymentStatus.toUpperCase()}</span>
                        <span className="ticket-count">{book.ticketsBooked} Ticket(s)</span>
                      </div>
                      <div className="ticket-price-total">₹{book.totalAmount.toFixed(2)}</div>
                      {book.qrCode && (
                        <div className="ticket-qr-preview">
                          <img src={book.qrCode} alt="Ticket QR" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <span>📅</span>
            <p>No events in this category.</p>
          </div>
        ) : (
          <div className="events-grid">
            {filtered.map((event) => {
              const slotInfo = getSlotsLabel(event.availableTickets, event.totalTickets);
              const catColor = CATEGORY_COLORS[event.category] || "#888";
              const pct = Math.round(((event.totalTickets - event.availableTickets) / event.totalTickets) * 100);
              return (
                <div
                  key={event.id}
                  className="event-card"
                  onClick={() => {
                    setActiveModal(event);
                    setMapVenue(event.venue);
                  }}
                  style={{ "--cat-color": catColor }}
                >
                  <div className="card-top">
                    <div className="event-emoji">{event.imageEmoji}</div>
                    <div className="card-badges">
                      <span className="cat-badge" style={{ background: catColor + "22", color: catColor, border: `1px solid ${catColor}44` }}>
                        {event.category}
                      </span>
                      <span className="slot-badge" style={{ color: slotInfo.color }}>
                        ● {slotInfo.text}
                      </span>
                    </div>
                  </div>

                  <h3 className="event-name">{event.name}</h3>
                  <p className="event-dept">🏛️ {event.department}</p>
                  <p className="event-desc">{event.description.slice(0, 100)}...</p>

                  <div className="event-meta">
                    <span>📅 {formatDate(event.startDate)}</span>
                    <span>⏰ {formatTime(event.startDate)}</span>
                    <span>📍 {event.venue.split(",")[0]}</span>
                  </div>

                  {/* Slots progress bar */}
                  <div className="slots-bar">
                    <div className="slots-progress" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${catColor}, ${catColor}88)` }} />
                  </div>

                  <div className="card-footer">
                    <span className="ticket-price">₹{event.ticketPrice}</span>
                    <button
                      className="btn-view"
                      onClick={(e) => { e.stopPropagation(); setActiveModal(event); }}
                    >
                      View Details →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="dash-footer">
        <p>© 2026 CampusTix Platform · Powered by IT Department</p>
      </footer>

      {/* Event Modal */}
      {activeModal && (
        <EventModal
          event={activeModal}
          onClose={() => setActiveModal(null)}
          onBook={() => { setActiveModal(null); onSelectEvent(activeModal); }}
        />
      )}
    </div>
  );
};

export default Dashboard;

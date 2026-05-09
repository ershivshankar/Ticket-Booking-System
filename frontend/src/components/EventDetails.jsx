import React from "react";
import MapComponent from "./MapComponent";
import "./ComponentStyles.css";

const EventDetails = ({ event }) => {
  if (!event) return <div className="card event-details skeleton">Loading Event...</div>;

  return (
    <div className="card event-details">
      <div className="card-header">
        <h2>{event.name}</h2>
        <span className="badge">Organized by {event.department}</span>
      </div>
      <div className="card-body">
        <div className="info-row">
          <span className="icon">📅</span>
          <div>
            <strong>Date & Time</strong>
            <p>{new Date(event.startDate).toLocaleString()}</p>
          </div>
        </div>
        <div className="info-row">
          <span className="icon">📍</span>
          <div>
            <strong>Venue</strong>
            <p>{event.venue}</p>
          </div>
        </div>
        <div className="info-row">
          <span className="icon">💵</span>
          <div>
            <strong>Ticket Price</strong>
            <p>₹{event.ticketPrice}</p>
          </div>
        </div>
        <div className="info-row highlight">
          <span className="icon">🎟️</span>
          <div>
            <strong>Available Tickets</strong>
            <p className="highlight-text">{event.availableTickets}</p>
          </div>
        </div>
        <div className="info-row">
          <span className="icon">📝</span>
          <div>
            <strong>Description</strong>
            <p>{event.description}</p>
          </div>
        </div>
        {event.latitude && event.longitude && (
          <div className="map-container">
            <MapComponent event={event} />
          </div>
        )}
      </div>
    </div>
  );
};

export default EventDetails;

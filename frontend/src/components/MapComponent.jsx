import React, { useState } from "react";
import { GoogleMap, LoadScript, Marker, InfoWindow } from "@react-google-maps/api";
import { getDirections } from "../services/api";

const MapComponent = ({ event }) => {
  const [selected, setSelected] = useState(null);
  const [directions, setDirections] = useState(null);

  const containerStyle = {
    width: "100%",
    height: "400px",
  };

  const center = {
    lat: event.latitude || 28.6139, // Default to Delhi
    lng: event.longitude || 77.2090,
  };

  const getUserLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
      } else {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      }
    });
  };

  const handleGetDirections = async () => {
    try {
      const position = await getUserLocation();
      const origin = `${position.coords.latitude},${position.coords.longitude}`;
      const destination = `${event.latitude},${event.longitude}`;
      const res = await getDirections(origin, destination);
      if (res.success) {
        setDirections(res.data);
      }
    } catch (error) {
      console.error("Error getting directions:", error);
    }
  };

  return (
    <LoadScript googleMapsApiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY}>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={15}
      >
        <Marker
          position={center}
          onClick={() => setSelected(event)}
        />
        {selected && (
          <InfoWindow
            position={center}
            onCloseClick={() => setSelected(null)}
          >
            <div>
              <h3>{selected.name}</h3>
              <p>{selected.venue}</p>
              <button onClick={handleGetDirections}>Get Directions</button>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </LoadScript>
  );
};

export default MapComponent;
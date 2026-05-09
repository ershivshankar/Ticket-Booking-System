const { Client } = require("@googlemaps/google-maps-services-js");

// GET /api/maps/directions
const getDirections = async (req, res) => {
  const { origin, destination } = req.query;

  if (!origin || !destination) {
    return res.status(400).json({ success: false, message: "Origin and destination are required." });
  }

  if (!process.env.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY === "your-google-maps-key") {
    // Mock directions for development
    return res.status(200).json({ 
      success: true, 
      message: "Development Mode: Using mock directions.",
      data: {
        routes: [{
          legs: [{
            distance: { text: "2.5 km" },
            duration: { text: "15 mins" },
            steps: [
              { html_instructions: "Head north on Campus Road" },
              { html_instructions: "Turn right onto Block B Avenue" },
              { html_instructions: "Arrive at Main Auditorium" }
            ]
          }]
        }]
      }
    });
  }

  const client = new Client({});

  try {
    const response = await client.directions({
      params: {
        origin,
        destination,
        key: process.env.GOOGLE_MAPS_API_KEY,
      },
    });

    res.status(200).json({ success: true, data: response.data });
  } catch (error) {
    console.error("Maps error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

module.exports = { getDirections };
const express = require("express");
const router = express.Router();
const { getDirections } = require("../controllers/mapsController");

// GET /api/maps/directions
router.get("/directions", getDirections);

module.exports = router;
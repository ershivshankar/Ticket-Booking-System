const Razorpay = require("razorpay");

// POST /api/payment/create-order
const createOrder = async (req, res) => {
  const { amount, currency = "INR" } = req.body;

  if (!amount) {
    return res.status(400).json({ success: false, message: "Amount is required." });
  }

  if (!process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID === "your-razorpay-key-id") {
    // Mock order for development
    return res.status(200).json({ 
      success: true, 
      message: "Development Mode: Simulated order created.",
      order: {
        id: `order_mock_${Date.now()}`,
        amount: amount * 100,
        currency,
        status: "created"
      }
    });
  }

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  try {
    const options = {
      amount: amount * 100, // Razorpay expects amount in paisa
      currency,
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error("Payment error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

module.exports = { createOrder };
const OpenAI = require("openai");

// POST /api/chatbot/message
const sendMessage = async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ success: false, message: "Message is required." });
  }

  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "your-openai-key") {
    // Enhanced rule-based fallback for development
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes("hello") || lowerMessage.includes("hi")) {
      return res.status(200).json({ success: true, reply: "Hello! Welcome to CampusTix Assistant. How can I help you today?" });
    }
    if (lowerMessage.includes("book") || lowerMessage.includes("how to")) {
      return res.status(200).json({ success: true, reply: "To book a ticket: 1. Pick an event from the dashboard. 2. Click 'Book Now'. 3. Enter your details and verify with OTP. 4. Complete the payment!" });
    }
    if (lowerMessage.includes("otp") || lowerMessage.includes("verify")) {
      return res.status(200).json({ success: true, reply: "In development mode, you can use '123456' as the OTP for any verification!" });
    }
    if (lowerMessage.includes("payment") || lowerMessage.includes("pay")) {
      return res.status(200).json({ success: true, reply: "We use Razorpay for secure payments. If testing, we simulate a successful payment for you." });
    }
    if (lowerMessage.includes("event") || lowerMessage.includes("list")) {
      return res.status(200).json({ success: true, reply: "We have several events like TechFest, Hackathons, and Cultural Days. Check the dashboard for the full list!" });
    }
    
    return res.status(200).json({ success: true, reply: "I'm not sure I understand. Try asking about 'how to book', 'OTP', or 'payments'!" });
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a helpful chatbot for a ticket booking system. Answer FAQs about event booking, ticket status, and support. Be concise and friendly."
        },
        {
          role: "user",
          content: message
        }
      ],
    });

    const reply = completion.choices[0].message.content;

    res.status(200).json({ success: true, reply });
  } catch (error) {
    console.error("Chatbot error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

module.exports = { sendMessage };
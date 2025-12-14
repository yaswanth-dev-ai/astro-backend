require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

app.post("/api/request-reading", async (req, res) => {
  try {
    const booking = {
      Name: req.body.name,
      Email: req.body.email,
      Phone: req.body.phone,
      BirthDate: req.body.birthDate,
      BirthTime: req.body.birthTime,
      Service: req.body.service,
      Message: req.body.message,
      Date: new Date().toLocaleString()
    };

    // ✅ EMAIL (Resend)
    await resend.emails.send({
      from: "Sri Lakshmi Gayatri <onboarding@resend.dev>",
      to: process.env.RECEIVER_MAIL,
      subject: "🔔 New Astrology Reading Request",
      html: `
        <h2>New Booking Received</h2>
        <p><b>Name:</b> ${booking.Name}</p>
        <p><b>Email:</b> ${booking.Email}</p>
        <p><b>Phone:</b> ${booking.Phone}</p>
        <p><b>Birth Date:</b> ${booking.BirthDate}</p>
        <p><b>Birth Time:</b> ${booking.BirthTime}</p>
        <p><b>Service:</b> ${booking.Service}</p>
        <p><b>Message:</b> ${booking.Message}</p>
      `
    });

    res.json({ success: true });
  } catch (err) {
    console.error("BACKEND ERROR:", err);
    res.status(500).json({ success: false });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Backend running on port ${PORT}`);
});


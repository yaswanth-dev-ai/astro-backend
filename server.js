require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const fetch = require("node-fetch");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

/* =========================
   GMAIL SMTP TRANSPORT
========================= */
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Gmail App Password
  },
});

/* =========================
   API ENDPOINT
========================= */
app.post("/api/request-reading", async (req, res) => {
  try {
    const booking = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      birthDate: req.body.birthDate,
      birthTime: req.body.birthTime,
      service: req.body.service,
      message: req.body.message,
      date: new Date().toLocaleString(),
    };

    // 1️⃣ Save to Google Sheet
    await fetch(process.env.SHEET_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(booking),
    });

    // 2️⃣ Send email to FATHER
    await transporter.sendMail({
      from: `"Sri Lakshmi Gayatri" <${process.env.EMAIL_USER}>`,
      to: process.env.RECEIVER_MAIL, // 👈 father mail
      subject: "🔔 New Astrology Reading Request",
      html: `
        <h2>New Booking Received</h2>
        <p><b>Name:</b> ${booking.name}</p>
        <p><b>Email:</b> ${booking.email}</p>
        <p><b>Phone:</b> ${booking.phone}</p>
        <p><b>Birth Date:</b> ${booking.birthDate}</p>
        <p><b>Birth Time:</b> ${booking.birthTime}</p>
        <p><b>Service:</b> ${booking.service}</p>
        <p><b>Message:</b> ${booking.message}</p>
      `,
    });

    res.json({ success: true });
  } catch (error) {
    console.error("BACKEND ERROR:", error);
    res.status(500).json({ success: false });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Backend running on port ${PORT}`);
});


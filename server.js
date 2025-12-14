require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const fetch = require("node-fetch");


const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

/* ==========================
   GMAIL CONFIG
========================== */
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // MUST be false
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false
  }
});

/* ==========================
   API ENDPOINT
========================== */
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

    // Save to Google Sheet
    await fetch(process.env.SHEET_URL, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name: booking.Name,
    email: booking.Email,
    phone: booking.Phone,
    birthDate: booking.BirthDate,
    birthTime: booking.BirthTime,
    service: booking.Service,
    message: booking.Message
  }),
});


    // Send Email
   await transporter.sendMail({
  from: process.env.EMAIL_USER,
  to: process.env.RECEIVER_EMAIL,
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
    console.error(err);
    res.status(500).json({ success: false });
  }
});

/* ==========================
   START SERVER
========================== */
app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const XLSX = require("xlsx");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;

/* ==========================
   GMAIL CONFIG
========================== */
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

/* ==========================
   SAVE TO EXCEL
========================== */
function saveToExcel(data) {
  const file = "bookings.xlsx";
  let workbook;
  let worksheet;

  if (fs.existsSync(file)) {
    workbook = XLSX.readFile(file);
    worksheet = workbook.Sheets["Bookings"];
  } else {
    workbook = XLSX.utils.book_new();
    worksheet = XLSX.utils.json_to_sheet([]);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Bookings");
  }

  const existingData = XLSX.utils.sheet_to_json(worksheet);
  existingData.push(data);

  const newSheet = XLSX.utils.json_to_sheet(existingData);
  workbook.Sheets["Bookings"] = newSheet;
  XLSX.writeFile(workbook, file);
}

/* ==========================
   API ENDPOINT
========================== */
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

    // Save to Excel
    saveToExcel(booking);

    // Send Email
   await transporter.sendMail({
  from: process.env.EMAIL_USER,
  to: process.env.RECEIVER_EMAIL,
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
    console.error(err);
    res.status(500).json({ success: false });
  }
});

/* ==========================
   START SERVER
========================== */
app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});

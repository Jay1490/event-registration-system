// require("dotenv").config();
// const express    = require("express");
// const cors       = require("cors");
// const mongoose   = require("mongoose");
// const twilio     = require("twilio");
// const nodemailer = require("nodemailer");

// const app = express();
// app.use(cors());
// app.use(express.json());

// // ─── Twilio Verify Client ─────────────────────────────────────────────────────
// const twilioClient = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);

// // ─── Nodemailer Transporter ───────────────────────────────────────────────────
// const transporter = nodemailer.createTransport({
//   service: "gmail",
//   auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
// });

// // ─── MongoDB Connection ───────────────────────────────────────────────────────
// const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/event-registration";

// mongoose.connect(MONGO_URI)
//   .then(() => console.log("✅ MongoDB connected"))
//   .catch((err) => { console.error("❌ MongoDB connection failed:", err.message); process.exit(1); });

// // ─── Schemas & Models ────────────────────────────────────────────────────────
// const registrationSchema = new mongoose.Schema({
//   name:         { type: String, required: true, trim: true },
//   email:        { type: String, required: true, trim: true, lowercase: true },
//   phone:        { type: String, required: true, unique: true, trim: true },
//   passes:       { type: String, required: true, enum: ["1", "2"] },
//   registeredAt: { type: Date, default: Date.now },
// });

// // Stores user data temporarily while OTP is being verified (auto-deleted after 10 min)
// const pendingSchema = new mongoose.Schema({
//   phone:     { type: String, required: true, unique: true },
//   userData:  { type: Object, required: true },
//   createdAt: { type: Date, default: Date.now, expires: 600 },
// });

// const Registration = mongoose.model("Registration", registrationSchema);
// const PendingUser  = mongoose.model("PendingUser", pendingSchema);

// // ─── SEND OTP via Twilio Verify ───────────────────────────────────────────────
// // async function sendOTP(phone) {
// //   await twilioClient.verify.v2
// //     .services(process.env.TWILIO_VERIFY_SID)
// //     .verifications.create({ to: phone, channel: "sms" });
// //   console.log(`\n📱 OTP sent to ${phone}\n`);
// // }

// // // ─── VERIFY OTP via Twilio Verify ─────────────────────────────────────────────
// // async function verifyOTP(phone, code) {
// //   const result = await twilioClient.verify.v2
// //     .services(process.env.TWILIO_VERIFY_SID)
// //     .verificationChecks.create({ to: phone, code });
// //   return result.status === "approved";
// // }
// async function sendOTP(phone, otp) {
//   const axios = require('axios');
//   const number = phone.replace("+91", ""); // Fast2SMS needs 10 digits only
//   await axios.post("https://www.fast2sms.com/dev/bulkV2", {
//     route: "otp",
//     variables_values: otp,
//     numbers: number,
//   }, {
//     headers: { authorization: process.env.FAST2SMS_KEY }
//   });
// }
// // ─── SEND CONFIRMATION EMAIL ──────────────────────────────────────────────────
// async function sendConfirmation(data) {
//   await transporter.sendMail({
//     from: process.env.MAIL_USER,
//     to: data.email,
//     subject: "✅ Event Registration Confirmed!",
//     html: `
//       <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:24px;background:#0a0a0a;color:#fff;border-radius:16px;">
//         <h2 style="color:#a78bfa;">🎵 You're In!</h2>
//         <p>Hi <strong>${data.name}</strong>, your registration is confirmed!</p>
//         <table style="width:100%;margin-top:16px;border-collapse:collapse;">
//           <tr><td style="color:#888;padding:8px 0;border-bottom:1px solid #222;">Passes</td><td style="padding:8px 0;border-bottom:1px solid #222;">${data.passes}</td></tr>
//           <tr><td style="color:#888;padding:8px 0;border-bottom:1px solid #222;">Phone</td><td style="padding:8px 0;border-bottom:1px solid #222;">${data.phone}</td></tr>
//           <tr><td style="color:#888;padding:8px 0;">Email</td><td style="padding:8px 0;">${data.email}</td></tr>
//         </table>
//         <p style="margin-top:24px;color:#666;">See you at the event! 🎉</p>
//       </div>
//     `,
//   });
//   console.log(`\n✅ Confirmation email sent to ${data.email}\n`);
// }

// // ═══════════════════════════════════════════════════════════════════════════
// // ROUTES
// // ═══════════════════════════════════════════════════════════════════════════

// // POST /api/register
// app.post("/api/register", async (req, res) => {
//   const { name, email, phone, passes } = req.body;

//   if (!name || !email || !phone || !passes)
//     return res.status(400).json({ error: "All fields are required." });

//   if (!/^\+?[0-9]{10,15}$/.test(phone.replace(/\s/g, "")))
//     return res.status(400).json({ error: "Invalid phone number. Use +91XXXXXXXXXX format." });

//   if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
//     return res.status(400).json({ error: "Invalid email address." });

//   if (!["1", "2"].includes(String(passes)))
//     return res.status(400).json({ error: "Passes must be 1 or 2." });

//   const normalizedPhone = phone.startsWith("+") ? phone : `+91${phone}`;

//   try {
//     const existing = await Registration.findOne({ phone: normalizedPhone });
//     if (existing)
//       return res.status(409).json({ error: "This phone number is already registered." });

//     await PendingUser.findOneAndUpdate(
//       { phone: normalizedPhone },
//       { userData: { name, email, phone: normalizedPhone, passes } },
//       { upsert: true, new: true }
//     );

//     await sendOTP(normalizedPhone);

//     return res.json({
//       message: "OTP sent successfully.",
//       expiresAt: Date.now() + 5 * 60 * 1000,
//     });

//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ error: "Failed to send OTP. Check phone format (+91XXXXXXXXXX)." });
//   }
// });

// // POST /api/verify-otp
// app.post("/api/verify-otp", async (req, res) => {
//   const { phone, otp } = req.body;

//   if (!phone || !otp)
//     return res.status(400).json({ error: "Phone and OTP are required." });

//   const normalizedPhone = phone.startsWith("+") ? phone : `+91${phone}`;

//   try {
//     const pending = await PendingUser.findOne({ phone: normalizedPhone });
//     if (!pending)
//       return res.status(400).json({ error: "No pending registration found. Please register again." });

//     const approved = await verifyOTP(normalizedPhone, otp.trim());
//     if (!approved)
//       return res.status(401).json({ error: "Invalid or expired OTP. Please try again." });

//     const reg = await Registration.create({ ...pending.userData, registeredAt: new Date() });
//     await PendingUser.deleteOne({ phone: normalizedPhone });

//     sendConfirmation(reg).catch(console.error);

//     return res.json({ message: "Registration successful!", registration: reg });

//   } catch (err) {
//     if (err.code === 11000)
//       return res.status(409).json({ error: "This phone number is already registered." });
//     console.error(err);
//     return res.status(500).json({ error: "Server error." });
//   }
// });

// // POST /api/resend-otp
// app.post("/api/resend-otp", async (req, res) => {
//   const { phone } = req.body;
//   if (!phone) return res.status(400).json({ error: "Phone required." });

//   const normalizedPhone = phone.startsWith("+") ? phone : `+91${phone}`;

//   try {
//     const alreadyDone = await Registration.findOne({ phone: normalizedPhone });
//     if (alreadyDone)
//       return res.status(409).json({ error: "Already registered." });

//     const pending = await PendingUser.findOne({ phone: normalizedPhone });
//     if (!pending)
//       return res.status(400).json({ error: "No pending registration found. Please register again." });

//     await sendOTP(normalizedPhone);

//     return res.json({ message: "OTP resent.", expiresAt: Date.now() + 5 * 60 * 1000 });

//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ error: "Failed to resend OTP." });
//   }
// });

// // GET /api/registrations
// app.get("/api/registrations", async (req, res) => {
//   try {
//     const all = await Registration.find().sort({ registeredAt: -1 }).lean();
//     return res.json(all);
//   } catch (err) {
//     return res.status(500).json({ error: "Could not fetch registrations." });
//   }
// });

// // GET /api/registrations/count
// app.get("/api/registrations/count", async (req, res) => {
//   try {
//     const count = await Registration.countDocuments();
//     return res.json({ count });
//   } catch (err) {
//     return res.status(500).json({ error: "Could not fetch count." });
//   }
// });

// // ─── Start ───────────────────────────────────────────────────────────────────
// const PORT = process.env.PORT || 4000;
// app.listen(PORT, () => console.log(`🎵 Event backend running on http://localhost:${PORT}`));

require("dotenv").config();
const express    = require("express");
const cors       = require("cors");
const mongoose   = require("mongoose");
const nodemailer = require("nodemailer");

const app = express();
app.use(cors());
app.use(express.json());

// ─── Nodemailer Transporter ───────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
});

// ─── MongoDB Connection ───────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/event-registration";

mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => { console.error("❌ MongoDB connection failed:", err.message); process.exit(1); });

// ─── Schemas ──────────────────────────────────────────────────────────────────

const registrationSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true, trim: true, lowercase: true },
  phone:        { type: String, required: true, unique: true, trim: true },
  passes:       { type: String, required: true, enum: ["1", "2"] },
  registeredAt: { type: Date, default: Date.now },
});

// Pending: stores form data + OTP until verified (auto-deleted after 10 min)
const pendingSchema = new mongoose.Schema({
  phone:     { type: String, required: true, unique: true },
  otp:       { type: String, required: true },
  expiresAt: { type: Date, required: true },
  userData:  { type: Object, required: true },
  createdAt: { type: Date, default: Date.now, expires: 600 },
});

const Registration = mongoose.model("Registration", registrationSchema);
const PendingUser  = mongoose.model("PendingUser", pendingSchema);

// ─── Helpers ──────────────────────────────────────────────────────────────────
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ─── Send OTP Email ───────────────────────────────────────────────────────────
async function sendOTPEmail(email, name, otp) {
  await transporter.sendMail({
    from: `"Event Registration" <${process.env.MAIL_USER}>`,
    to: email,
    subject: "🎵 Your Event Registration OTP",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;background:#0a0a0a;color:#fff;border-radius:16px;">
        <h2 style="color:#a78bfa;margin:0 0 8px;">🎵 Verify Your Email</h2>
        <p style="color:#aaa;margin:0 0 24px;">Hi <strong style="color:#fff;">${name}</strong>, use the OTP below to complete your registration.</p>
        <div style="background:#1a0a2e;border:1px solid rgba(139,92,246,0.3);border-radius:12px;padding:24px;text-align:center;margin-bottom:24px;">
          <p style="color:#aaa;font-size:13px;margin:0 0 8px;letter-spacing:0.1em;text-transform:uppercase;">Your OTP</p>
          <h1 style="color:#a78bfa;font-size:42px;letter-spacing:0.2em;margin:0;">${otp}</h1>
          <p style="color:#666;font-size:12px;margin:12px 0 0;">Valid for 5 minutes only</p>
        </div>
        <p style="color:#555;font-size:12px;margin:0;">Do not share this OTP with anyone. If you did not request this, ignore this email.</p>
      </div>
    `,
  });
  console.log(`\n📧 OTP sent to ${email}: ${otp}\n`);
}

// ─── Send Confirmation Email ──────────────────────────────────────────────────
async function sendConfirmationEmail(data) {
  await transporter.sendMail({
    from: `"Event Registration" <${process.env.MAIL_USER}>`,
    to: data.email,
    subject: "✅ Registration Confirmed — See You There!",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;background:#0a0a0a;color:#fff;border-radius:16px;">
        <h2 style="color:#a78bfa;margin:0 0 8px;">🎉 You're Registered!</h2>
        <p style="color:#aaa;margin:0 0 24px;">Hi <strong style="color:#fff;">${data.name}</strong>, your spot is confirmed!</p>
        <div style="background:#1a0a2e;border:1px solid rgba(139,92,246,0.3);border-radius:12px;padding:20px;margin-bottom:24px;">
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="color:#666;padding:8px 0;border-bottom:1px solid #1f1f1f;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;">Name</td>
              <td style="padding:8px 0;border-bottom:1px solid #1f1f1f;text-align:right;">${data.name}</td>
            </tr>
            <tr>
              <td style="color:#666;padding:8px 0;border-bottom:1px solid #1f1f1f;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;">Email</td>
              <td style="padding:8px 0;border-bottom:1px solid #1f1f1f;text-align:right;">${data.email}</td>
            </tr>
            <tr>
              <td style="color:#666;padding:8px 0;border-bottom:1px solid #1f1f1f;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;">Phone</td>
              <td style="padding:8px 0;border-bottom:1px solid #1f1f1f;text-align:right;">${data.phone}</td>
            </tr>
            <tr>
              <td style="color:#666;padding:8px 0;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;">Passes</td>
              <td style="padding:8px 0;text-align:right;color:#a78bfa;font-weight:bold;">${data.passes} Pass${data.passes > 1 ? "es" : ""}</td>
            </tr>
          </table>
        </div>
        <p style="color:#555;font-size:12px;margin:0;">Show this email at the venue entrance. See you at the event! 🎵</p>
      </div>
    `,
  });
  console.log(`\n✅ Confirmation sent to ${data.email}\n`);
}

// ═══════════════════════════════════════════════════════════════════════════
// ROUTES
// ═══════════════════════════════════════════════════════════════════════════

// POST /api/register — validate & send OTP to email
app.post("/api/register", async (req, res) => {
  const { name, email, phone, passes } = req.body;

  if (!name || !email || !phone || !passes)
    return res.status(400).json({ error: "All fields are required." });

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ error: "Invalid email address." });

  if (!/^\+?[0-9]{10,15}$/.test(phone.replace(/\s/g, "")))
    return res.status(400).json({ error: "Invalid phone number." });

  if (!["1", "2"].includes(String(passes)))
    return res.status(400).json({ error: "Passes must be 1 or 2." });

  const normalizedPhone = phone.startsWith("+91") ? phone : `+91${phone.replace(/\D/g,"")}`.slice(0, 13);

  try {
    // Block duplicate phone
    const existing = await Registration.findOne({ phone: normalizedPhone });
    if (existing)
      return res.status(409).json({ error: "This phone number is already registered." });

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Save pending record (upsert so retries work)
    await PendingUser.findOneAndUpdate(
      { phone: normalizedPhone },
      { otp, expiresAt, userData: { name, email, phone: normalizedPhone, passes } },
      { upsert: true, new: true }
    );

    await sendOTPEmail(email, name, otp);

    return res.json({
      message: "OTP sent to your email.",
      expiresAt: expiresAt.getTime(),
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to send OTP. Please try again." });
  }
});

// POST /api/verify-otp — verify OTP & complete registration
app.post("/api/verify-otp", async (req, res) => {
  const { phone, otp } = req.body;

  if (!phone || !otp)
    return res.status(400).json({ error: "Phone and OTP are required." });

  const normalizedPhone = phone.startsWith("+91") ? phone : `+91${phone.replace(/\D/g,"")}`.slice(0, 13);

  try {
    const pending = await PendingUser.findOne({ phone: normalizedPhone });

    if (!pending)
      return res.status(400).json({ error: "No pending registration found. Please register again." });

    if (new Date() > pending.expiresAt) {
      await PendingUser.deleteOne({ phone: normalizedPhone });
      return res.status(410).json({ error: "OTP has expired. Please register again." });
    }

    if (pending.otp !== otp.trim())
      return res.status(401).json({ error: "Invalid OTP. Please try again." });

    // Save to DB
    const reg = await Registration.create({ ...pending.userData, registeredAt: new Date() });
    await PendingUser.deleteOne({ phone: normalizedPhone });

    // Send confirmation email (non-blocking)
    sendConfirmationEmail(reg).catch(console.error);

    return res.json({ message: "Registration successful!", registration: reg });

  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ error: "This phone number is already registered." });
    console.error(err);
    return res.status(500).json({ error: "Server error." });
  }
});

// POST /api/resend-otp
app.post("/api/resend-otp", async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: "Phone required." });

  const normalizedPhone = phone.startsWith("+91") ? phone : `+91${phone.replace(/\D/g,"")}`.slice(0, 13);

  try {
    const alreadyDone = await Registration.findOne({ phone: normalizedPhone });
    if (alreadyDone)
      return res.status(409).json({ error: "Already registered." });

    const pending = await PendingUser.findOne({ phone: normalizedPhone });
    if (!pending)
      return res.status(400).json({ error: "No pending registration. Please register again." });

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await PendingUser.findOneAndUpdate({ phone: normalizedPhone }, { otp, expiresAt });
    await sendOTPEmail(pending.userData.email, pending.userData.name, otp);

    return res.json({ message: "OTP resent to your email.", expiresAt: expiresAt.getTime() });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to resend OTP." });
  }
});

// GET /api/registrations — all users
app.get("/api/registrations", async (req, res) => {
  try {
    const all = await Registration.find().sort({ registeredAt: -1 }).lean();
    return res.json(all);
  } catch (err) {
    return res.status(500).json({ error: "Could not fetch registrations." });
  }
});

// GET /api/registrations/count
app.get("/api/registrations/count", async (req, res) => {
  try {
    const count = await Registration.countDocuments();
    return res.json({ count });
  } catch (err) {
    return res.status(500).json({ error: "Could not fetch count." });
  }
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🎵 Event backend running on http://localhost:${PORT}`));
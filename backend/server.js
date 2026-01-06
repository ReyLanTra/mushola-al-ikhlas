require("dotenv").config();
require("./services/cron.service");

const express = require("express");
const cors = require("cors");
const http = require("http");
const cron = require("node-cron");

const app = require("./app");
const { sequelize } = require("./models");
const { loadJadwalHariIni } = require("./services/jadwal.service");

// ===============================
// MIDDLEWARE
// ===============================
app.use(cors({
  origin: ["https://al-ikhlas.reyzar.my.id"],
  credentials: true
}));

app.use(express.json());

// ===============================
// STATIC FILE
// ===============================
app.use("/uploads", express.static("backend/uploads"));

// ===============================
// ROUTES
// ===============================
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/admin/auth", require("./routes/adminAuth.routes"));
app.use("/api/jamaah-auth", require("./routes/jamaah-auth.routes"));

// app.use("/api/admin", require("./routes/admin.routes"));
app.use("/api/admin/jamaah", require("./routes/jamaah.routes"));
app.use("/api/jamaah", require("./routes/jamaah.routes"));

app.use("/api/theme", require("./routes/theme.routes"));
app.use("/api/settings", require("./routes/settings.routes"));
app.use("/api/galeri", require("./routes/galeri.routes"));

app.use("/api/pengumuman", require("./routes/pengumuman.routes"));
app.use("/api/pengumuman/interaksi", require("./routes/pengumuman-interaction.routes"));

app.use("/api/push", require("./routes/push.routes"));
app.use("/api/jadwal", require("./routes/jadwal.routes"));

app.use("/api/admin-logs", require("./routes/activity-log.routes"));
app.use("/api/admin-logs/export", require("./routes/activity-log-export.routes"));

app.use("/api/admin-sessions", require("./routes/session.routes"));
app.use("/api/custom-notifications", require("./routes/custom-notification.routes"));
app.use("/api/chat", require("./routes/chat.routes"));
app.use("/api/admin-profile", require("./routes/admin-profile.routes"));
app.use("/api/admin-public", require("./routes/admin-public.routes"));
app.use("/api/audit", require("./routes/audit.routes"));
app.use("/api/login-history", require("./routes/login-history.routes"));
app.use("/api/export", require("./routes/export.routes"));

// ===============================
// HTTP + SOCKET.IO
// ===============================
const server = http.createServer(app);
require("./socket")(server);

// ===============================
// JADWAL SHOLAT
// ===============================
loadJadwalHariIni();

cron.schedule(
  "0 0 * * *",
  loadJadwalHariIni,
  { timezone: "Asia/Jakarta" }
);

// ===============================
// START SERVER
// ===============================
const PORT = process.env.PORT || 5000;

sequelize.authenticate()
  .then(() => {
    console.log("MySQL Connected");
    server.listen(PORT, () => {
      console.log(`Backend Mushola berjalan di http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error("Database connection failed:", err);
  });
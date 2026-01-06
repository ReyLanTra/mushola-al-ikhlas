const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const crypto = require("crypto");

const { logActivity } = require("../services/activity-log.service");
const mailService = require("../services/mail.service");
const adminNotify = require("../services/adminNotify.service");
const { User } = require("../models");

const SECRET = process.env.JWT_SECRET || "180420";
const GOOGLE_CLIENT_ID =
  "742858019362-gdd1ei74g9oa78t6l4g1hdia12obldfi.apps.googleusercontent.com";

const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

/* ===============================
   REGISTER JAMAAH
================================ */
exports.register = (req, res) => {
  const { nama, email, password } = req.body;

  if (!nama || !email || !password) {
    return res.status(400).json({ msg: "Data tidak lengkap" });
  }

  const hash = bcrypt.hashSync(password, 10);

  db.query(
    "INSERT INTO jamaah (nama, email, password) VALUES (?, ?, ?)",
    [nama, email, hash],
    err => {
      if (err) {
        return res.status(400).json({ msg: "Email sudah terdaftar" });
      }
      res.json({ msg: "Register berhasil" });
    }
  );
};

/* ===============================
   LOGIN JAMAAH (EMAIL)
================================ */
exports.login = (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM jamaah WHERE email = ?",
    [email],
    (err, result) => {
      if (!result || !result.length) {
        return res.status(401).json({ msg: "Akun tidak ditemukan" });
      }

      const user = result[0];

      if (user.status === "banned") {
        return res.status(403).json({ msg: "Akun dibanned admin" });
      }

      if (!user.password) {
        return res.status(401).json({ msg: "Gunakan login Google" });
      }

      const valid = bcrypt.compareSync(password, user.password);
      if (!valid) {
        return res.status(401).json({ msg: "Password salah" });
      }

      const token = jwt.sign(
        { id: user.id, role: "jamaah" },
        SECRET,
        { expiresIn: "1d" }
      );

      res.json({
        token,
        nama: user.nama
      });
    }
  );
};

/* ===============================
   GOOGLE OAUTH
================================ */
exports.googleOAuth = async (req, res) => {
  const { credential } = req.body;

  if (!credential) {
    return res.status(400).json({ msg: "Credential kosong" });
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    const email = payload.email;
    const nama = payload.name;
    const google_id = payload.sub;

    db.query(
      "SELECT * FROM jamaah WHERE email = ?",
      [email],
      (err, result) => {
        if (result && result.length) {
          const user = result[0];

          if (user.status === "banned") {
            return res.status(403).json({ msg: "Akun dibanned admin" });
          }

          const token = jwt.sign(
            { id: user.id, role: "jamaah" },
            SECRET,
            { expiresIn: "1d" }
          );

          return res.json({ token, nama: user.nama });
        }

        // REGISTER OTOMATIS
        db.query(
          "INSERT INTO jamaah (nama, email, google_id) VALUES (?, ?, ?)",
          [nama, email, google_id],
          (err, insert) => {
            if (err) {
              return res.status(500).json({ msg: "Gagal register Google" });
            }

            const token = jwt.sign(
              { id: insert.insertId, role: "jamaah" },
              SECRET,
              { expiresIn: "1d" }
            );

            res.json({ token, nama });
          }
        );
      }
    );
  } catch (err) {
    res.status(401).json({ msg: "Token Google tidak valid" });
  }
};

/* ===============================
   LOGOUT
================================ */
exports.logout = (req, res) => {
  logActivity(req, "Logout");
  res.json({
    success: true,
    message: "Logout berhasil"
  });
};

/* ===============================
   LOGIN ADMIN
================================ */
exports.loginAdmin = (req, res) => {
  const admin = req.admin;

  const token = jwt.sign(
    { id: admin.id, email: admin.email, role: admin.role },
    SECRET,
    { expiresIn: "12h" }
  );

  logActivity(req, "Login Admin");

  res.json({
    success: true,
    token,
    admin
  });
};

/* ===============================
   FORGOT PASSWORD
================================ */
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ where: { email } });
  if (!user) {
    return res.json({ message: "Jika email terdaftar, link akan dikirim." });
  }

  const token = crypto.randomBytes(32).toString("hex");

  user.reset_token = token;
  user.reset_expired = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  adminNotify.notifyAdmins("admin-notification", {
    type: "RESET_REQUEST",
    email,
    time: new Date()
  });

  await mailService.sendResetPasswordEmail(email, token);

  res.json({ message: "Link reset password telah dikirim ke email." });
};

/* ===============================
   RESET PASSWORD
================================ */
exports.resetPassword = async (req, res) => {
  const { token, password } = req.body;

  const user = await User.findOne({
    where: { reset_token: token }
  });

  if (!user || user.reset_expired < new Date()) {
    return res.status(400).json({ message: "Token tidak valid / kadaluarsa" });
  }

  user.password = await bcrypt.hash(password, 10);
  user.reset_token = null;
  user.reset_expired = null;
  await user.save();

  adminNotify.notifyAdmins("admin-notification", {
    type: "RESET_SUCCESS",
    email: user.email,
    time: new Date()
  });

  res.json({ message: "Password berhasil direset" });
};
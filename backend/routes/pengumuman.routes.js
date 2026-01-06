const db = require("../config/db");
const webpush = require("../config/push");

function sendNotif(judul) {
  db.query("SELECT subscription FROM push_subscriptions", (e, r) => {
    if (e) return;
    r.forEach(s => {
      webpush.sendNotification(
        JSON.parse(s.subscription),
        JSON.stringify({
          title: "📢 Pengumuman Mushola Al-Ikhlas",
          body: judul
        })
      ).catch(()=>{});
    });
  });
}

exports.getPengumuman = (req, res) => {
  db.query("SELECT * FROM pengumuman ORDER BY created_at DESC",
    (e, r) => e ? res.status(500).json(e) : res.json(r)
  );
};

exports.createPengumuman = (req, res) => {
  const { judul, isi, tanggal } = req.body;

  db.query(
    "INSERT INTO pengumuman (judul, isi, tanggal, created_by) VALUES (?,?,?,?)",
    [judul, isi, tanggal, req.admin.id],
    e => {
      if (e) return res.status(500).json(e);
      sendNotif(judul);
      res.json({ msg: "Pengumuman ditambahkan & notifikasi dikirim" });
    }
  );
};

exports.updatePengumuman = (req, res) => {
  db.query(
    "UPDATE pengumuman SET ? WHERE id=?",
    [req.body, req.params.id],
    e => e ? res.status(500).json(e) : res.json({ msg: "Updated" })
  );
};

exports.deletePengumuman = (req, res) => {
  db.query(
    "DELETE FROM pengumuman WHERE id=?",
    [req.params.id],
    e => e ? res.status(500).json(e) : res.json({ msg: "Deleted" })
  );
};
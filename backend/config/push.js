const webpush = require("web-push");

webpush.setVapidDetails(
  "mailto:alikhlas.pekunden@gmail.com",
  process.env.VAPID_PUBLIC,
  process.env.VAPID_PRIVATE
);

module.exports = webpush;
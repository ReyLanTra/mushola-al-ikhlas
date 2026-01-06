const token = localStorage.getItem("admin_token");
const form = document.getElementById("settingsForm");

fetch("https://al-ikhlas.reyzar.my.id/api/settings")
  .then(r => r.json())
  .then(d => {
    for (let k in d) {
      if (form[k]) {
        if (form[k].type === "checkbox")
          form[k].checked = !!d[k];
        else form[k].value = d[k] || "";
      }
    }
  });

form.onsubmit = e => {
  e.preventDefault();
  const data = {};

  [...form.elements].forEach(el => {
    if (el.name) {
      data[el.name] =
        el.type === "checkbox" ? el.checked : el.value;
    }
  });

  fetch("https://al-ikhlas.reyzar.my.id/api/settings", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: token
    },
    body: JSON.stringify(data)
  }).then(() => alert("Settings disimpan"));
};

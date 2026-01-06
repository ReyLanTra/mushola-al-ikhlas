const token = localStorage.getItem("admin_token");
const list = document.getElementById("listPengumuman");

fetch("https://al-ikhlas.reyzar.my.id/api/pengumuman")
  .then(res => res.json())
  .then(render);

function render(data) {
  list.innerHTML = "";
  data.forEach(p => {
    list.innerHTML += `
      <li>
        <b>${p.judul}</b> (${p.tanggal})
        <p>${p.isi}</p>
        <button onclick="hapus(${p.id})">🗑</button>
      </li>
    `;
  });
}

document.getElementById("pengumumanForm").onsubmit = e => {
  e.preventDefault();

  fetch("https://al-ikhlas.reyzar.my.id/api/pengumuman", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token
    },
    body: JSON.stringify({
      judul: judul.value,
      tanggal: tanggal.value,
      isi: isi.value
    })
  }).then(() => location.reload());
};

function hapus(id) {
  fetch(`https://al-ikhlas.reyzar.my.id/api/pengumuman/${id}`, {
    method: "DELETE",
    headers: { Authorization: token }
  }).then(() => location.reload());
}

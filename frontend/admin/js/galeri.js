const token = localStorage.getItem("admin_token");
const container = document.getElementById("galeriAdmin");

fetch("https://al-ikhlas.reyzar.my.id/api/galeri")
  .then(res => res.json())
  .then(data => {
    data.forEach(f => {
      container.innerHTML += `
        <div>
          <img src="http://localhost:4000/uploads/galeri/${f.file}" width="120">
          <button onclick="hapus(${f.id})">🗑</button>
        </div>
      `;
    });
  });

document.getElementById("galeriForm").onsubmit = e => {
  e.preventDefault();
  const formData = new FormData(e.target);

  fetch("https://al-ikhlas.reyzar.my.id/api/galeri", {
    method: "POST",
    headers: { Authorization: token },
    body: formData
  }).then(() => location.reload());
};

function hapus(id) {
  fetch(`https://al-ikhlas.reyzar.my.id/api/galeri/${id}`, {
    method: "DELETE",
    headers: { Authorization: token }
  }).then(() => location.reload());
}

let galeriData = [];

fetch("https://al-ikhlas.reyzar.my.id/api/galeri")
  .then(res => res.json())
  .then(data => {
    galeriData = data;
    render(data);
  });

function render(data) {
  const grid = document.getElementById("galeriGrid");
  grid.innerHTML = "";
  data.forEach(f => {
    grid.innerHTML += `
      <div class="frame" onclick="openFull('${f.file}')">
        <img src="https://al-ikhlas.reyzar.my.id/uploads/galeri/${f.file}">
      </div>
    `;
  });
}

function filterGaleri(kat) {
  if (kat === "all") render(galeriData);
  else render(galeriData.filter(g => g.kategori === kat));
}

function openFull(file) {
  const overlay = document.createElement("div");
  overlay.className = "fullscreen";
  overlay.innerHTML = `
    <img src="https://al-ikhlas.reyzar.my.id/uploads/galeri/${file}">
  `;
  overlay.onclick = () => overlay.remove();
  document.body.appendChild(overlay);
}

const grid = document.getElementById("services-grid");

SERVICES.forEach(service => {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <img src="${service.image_url}" alt="${service.name}">
    <div class="card-body">
      <h3>${service.name}</h3>
      <p class="meta">${service.description}</p>
      <p class="price">${service.price.toLocaleString("ru-RU")} ₽</p>
    </div>
  `;
  grid.appendChild(card);
});
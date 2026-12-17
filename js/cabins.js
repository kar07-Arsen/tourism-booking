const grid = document.getElementById("cabins-grid");

CABINS.forEach(cabin => {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <div class="card-media">
      <img src="${cabin.image_url}" alt="${cabin.name}">
    </div>
    <div class="card-body">
      <h3>${cabin.name}</h3>
      <p class="meta">${cabin.description}</p>
      <p class="meta">Вместимость: до ${cabin.capacity} чел.</p>
      <p class="price">${cabin.price_per_night.toLocaleString("ru-RU")} ₽ / ночь</p>
      <a class="btn btn-block" href="booking.html?id=${cabin.id}">Забронировать</a>
    </div>
  `;
  grid.appendChild(card);
});
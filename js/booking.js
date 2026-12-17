const params = new URLSearchParams(location.search);
const cabinId = Number(params.get("id"));
const cabin = CABINS.find(c => c.id === cabinId);

if (!cabin) {
  document.getElementById("cabin-name").textContent = "Домик не найден";
} else {
  document.getElementById("cabin-name").textContent = cabin.name;
  document.getElementById("cabin-info").textContent =
    `${cabin.description} • до ${cabin.capacity} чел. • ${cabin.price_per_night.toLocaleString("ru-RU")} ₽/ночь`;

  const checkIn = document.getElementById("check-in");
  const checkOut = document.getElementById("check-out");
  const dateError = document.getElementById("date-error");
  const summary = document.getElementById("summary");
  const submitBtn = document.getElementById("submit-btn");
  const form = document.getElementById("booking-form");
  const result = document.getElementById("result");

  // Запрещаем прошедшие даты
  const today = new Date().toISOString().split("T")[0];
  checkIn.min = today;
  checkOut.min = today;

  function updateSummary() {
    dateError.style.display = "none";
    const inVal = checkIn.value;
    const outVal = checkOut.value;
    if (!inVal || !outVal) { summary.style.display = "none"; submitBtn.disabled = true; return; }

    if (new Date(outVal) <= new Date(inVal)) {
      dateError.textContent = "Дата выезда должна быть позже даты заезда";
      dateError.style.display = "block";
      summary.style.display = "none";
      submitBtn.disabled = true;
      return;
    }

    const nights = nightsBetween(inVal, outVal);
    const total = nights * cabin.price_per_night;
    summary.textContent = `${nights} ноч. • Итого: ${total.toLocaleString("ru-RU")} ₽`;
    summary.style.display = "block";
    submitBtn.disabled = false;
  }

  checkIn.addEventListener("change", updateSummary);
  checkOut.addEventListener("change", updateSummary);
  updateSummary();

  form.addEventListener("submit", e => {
    e.preventDefault();

    const name = document.getElementById("guest-name").value.trim();
    const phone = document.getElementById("guest-phone").value.trim();
    const nameError = document.getElementById("name-error");
    const phoneError = document.getElementById("phone-error");

    let valid = true;

    // Имя: только буквы (и пробелы/дефис), не пустое
    if (!/^[А-Яа-яЁёA-Za-z\s-]+$/.test(name) || name.length < 2) {
      nameError.textContent = "Имя должно содержать только буквы (минимум 2 символа)";
      nameError.style.display = "block";
      valid = false;
    } else { nameError.style.display = "none"; }

    // Телефон: +7 (XXX) XXX-XX-XX
    if (!/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(phone)) {
      phoneError.textContent = "Формат: +7 (XXX) XXX-XX-XX";
      phoneError.style.display = "block";
      valid = false;
    } else { phoneError.style.display = "none"; }

    if (!valid) return;

    // Loading state
    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Проверяем даты...";

    // Имитация запроса к БД
    setTimeout(() => {
      if (isOverbooked(cabin.id, checkIn.value, checkOut.value)) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        result.innerHTML = `<div class="toast error">К сожалению, выбранные даты для этого домика уже заняты. Пожалуйста, выберите другие даты.</div>`;
        return;
      }

      const nights = nightsBetween(checkIn.value, checkOut.value);
      const total = nights * cabin.price_per_night;

      addBooking({
        cabin_id: cabin.id,
        guest_name: name,
        guest_phone: phone,
        check_in_date: checkIn.value,
        check_out_date: checkOut.value,
        total_price: total
      });

      submitBtn.textContent = originalText;
      const dateStr = new Date(checkIn.value).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
      result.innerHTML = `<div class="success">Бронь подтверждена! Ждем вас ${dateStr}.</div>`;
      form.reset();
      summary.style.display = "none";
      submitBtn.disabled = true;
    }, 400);
  });
}
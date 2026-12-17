const params = new URLSearchParams(location.search);
const cabinId = Number(params.get("id"));
const cabin = CABINS.find(c => c.id === cabinId);

const toastWrap = document.getElementById("toast-wrap");

function showToast(message, type = "success") {
  const t = document.createElement("div");
  t.className = `toast ${type}`;
  t.textContent = message;
  toastWrap.appendChild(t);
  setTimeout(() => t.remove(), 4000);
}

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
  const myBookings = document.getElementById("my-bookings");

  const today = new Date().toISOString().split("T")[0];
  checkIn.min = today;
  checkOut.min = today;

  // Бонус: блокируем занятые даты для этого домика
  const bookedDates = getBookedDates(cabin.id);
  function blockBooked(input) {
    input.addEventListener("input", () => {
      if (bookedDates.has(input.value)) {
        input.setCustomValidity("Эта дата уже занята");
        input.reportValidity();
        input.value = "";
      } else {
        input.setCustomValidity("");
      }
    });
  }
  blockBooked(checkIn);
  blockBooked(checkOut);

  function updateSummary() {
    dateError.style.display = "none";
    const inVal = checkIn.value;
    const outVal = checkOut.value;
    if (!inVal || !outVal) {
      summary.style.display = "none";
      submitBtn.disabled = true;
      return;
    }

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

  // Маска телефона
  const phoneInput = document.getElementById("guest-phone");
  phoneInput.addEventListener("input", e => {
    let digits = e.target.value.replace(/\D/g, "");
    if (digits.startsWith("8")) digits = "7" + digits.slice(1);
    if (!digits.startsWith("7")) digits = "7" + digits;
    digits = digits.slice(0, 11);

    let formatted = "+7";
    if (digits.length > 1) formatted += " (" + digits.slice(1, 4);
    if (digits.length >= 5) formatted += ") " + digits.slice(4, 7);
    if (digits.length >= 8) formatted += "-" + digits.slice(7, 9);
    if (digits.length >= 10) formatted += "-" + digits.slice(9, 11);
    e.target.value = formatted;
  });

  form.addEventListener("submit", e => {
    e.preventDefault();

    const name = document.getElementById("guest-name").value.trim();
    const phone = phoneInput.value.trim();
    const nameError = document.getElementById("name-error");
    const phoneError = document.getElementById("phone-error");

    let valid = true;

    if (!/^[А-Яа-яЁёA-Za-z\s-]+$/.test(name) || name.length < 2) {
      nameError.textContent = "Имя должно содержать только буквы (минимум 2 символа)";
      nameError.style.display = "block";
      valid = false;
    } else { nameError.style.display = "none"; }

    if (!/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(phone)) {
      phoneError.textContent = "Формат: +7 (XXX) XXX-XX-XX";
      phoneError.style.display = "block";
      valid = false;
    } else { phoneError.style.display = "none"; }

    if (!valid) return;

    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Проверяем даты...";

    setTimeout(() => {
      if (isOverbooked(cabin.id, checkIn.value, checkOut.value)) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        showToast("К сожалению, выбранные даты для этого домика уже заняты. Пожалуйста, выберите другие даты.", "error");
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
      result.innerHTML = `<div class="success-box">Бронь подтверждена! Ждем вас ${dateStr}.</div>`;
      showToast("Бронь успешно создана", "success");

      form.reset();
      summary.style.display = "none";
      submitBtn.disabled = true;
      updateMyBookings();
    }, 400);
  });

  function updateMyBookings() {
    const bookings = getBookings().filter(b => b.cabin_id === cabin.id);
    if (!bookings.length) {
      myBookings.innerHTML = `<p class="meta" style="color:#475569;">Пока нет броней для этого домика.</p>`;
      return;
    }
    myBookings.innerHTML = bookings.map(b => `
      <div class="booking-item">
        <div>
          <strong>${b.guest_name}</strong> • ${b.guest_phone}<br>
          ${new Date(b.check_in_date).toLocaleDateString("ru-RU")} — ${new Date(b.check_out_date).toLocaleDateString("ru-RU")}
        </div>
        <div class="price">${b.total_price.toLocaleString("ru-RU")} ₽</div>
      </div>
    `).join("");
  }

  updateMyBookings();
}
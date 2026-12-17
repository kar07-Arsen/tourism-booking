const STORAGE_KEY = "tb_bookings";

function getBookings() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function saveBookings(bookings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

// Количество ночей: выезд - заезд (день выезда не входит)
function nightsBetween(checkIn, checkOut) {
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  return Math.round((outDate - inDate) / (1000 * 60 * 60 * 24));
}

// Anti-overbooking: есть ли пересечение
function isOverbooked(cabinId, checkIn, checkOut) {
  const bookings = getBookings();
  return bookings.some(b =>
    b.cabin_id === cabinId &&
    new Date(b.check_in_date) < new Date(checkOut) &&
    new Date(b.check_out_date) > new Date(checkIn)
  );
}

function addBooking(booking) {
  const bookings = getBookings();
  booking.id = Date.now();
  booking.created_at = new Date().toISOString();
  bookings.push(booking);
  saveBookings(bookings);
  return booking;
}
const STORAGE_KEY = "kb_bookings";

function getBookings() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function saveBookings(bookings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function nightsBetween(checkIn, checkOut) {
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  return Math.round((outDate - inDate) / (1000 * 60 * 60 * 24));
}

function isOverbooked(cabinId, checkIn, checkOut) {
  const bookings = getBookings();
  return bookings.some(b =>
    b.cabin_id === cabinId &&
    new Date(b.check_in_date) < new Date(checkOut) &&
    new Date(b.check_out_date) > new Date(checkIn)
  );
}

function getBookedDates(cabinId) {
  const set = new Set();
  getBookings()
    .filter(b => b.cabin_id === cabinId)
    .forEach(b => {
      const cur = new Date(b.check_in_date);
      const end = new Date(b.check_out_date);
      while (cur < end) {
        set.add(cur.toISOString().split("T")[0]);
        cur.setDate(cur.getDate() + 1);
      }
    });
  return set;
}

function addBooking(booking) {
  const bookings = getBookings();
  booking.id = Date.now();
  booking.created_at = new Date().toISOString();
  bookings.push(booking);
  saveBookings(bookings);
  return booking;
}
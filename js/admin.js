
const API_URL = "http://127.0.0.1:5000/api/bookings";

const totalBookings = document.getElementById("total-bookings");
const totalRevenue = document.getElementById("total-revenue");
const bookingsTable = document.getElementById("bookings-table");
const loadingMessage = document.getElementById("loading-message");

const searchInput = document.getElementById("search-booking");
const dateFilter = document.getElementById("date-filter");
const refreshButton = document.getElementById("refresh-btn");

let allBookings = [];


// Load bookings from backend
async function loadBookings() {

    try {

        loadingMessage.textContent = "Loading bookings...";

        refreshButton.disabled = true;

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load bookings");
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message || "Something went wrong");
        }

        allBookings = result.bookings;

        // Update dashboard statistics
        totalBookings.textContent = result.total_bookings;

        const revenue = allBookings.reduce((total, booking) => {
            return total + Number(booking.price);
        }, 0);

        totalRevenue.textContent = "₹" + revenue.toFixed(2);

        // Display all bookings
        displayBookings(allBookings);

    }

    catch (error) {

        console.error("Booking Error:", error);

        loadingMessage.textContent =
            "Failed to load bookings. Please check the backend server.";

    }

    finally {

        refreshButton.disabled = false;

    }

}


// Display bookings in table
function displayBookings(bookings) {

    bookingsTable.innerHTML = "";

    if (bookings.length === 0) {

        loadingMessage.textContent = "No bookings found.";

        return;
    }

    loadingMessage.textContent = "";

    bookings.forEach((booking) => {

        const row = document.createElement("tr");

        const values = [
            booking.id,
            booking.service_name,
            booking.customer_name,
            booking.customer_email,
            booking.customer_phone,
            booking.booking_date,
            booking.slot,
            "₹" + Number(booking.price).toFixed(2)
        ];

        values.forEach((value) => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "";

            row.appendChild(cell);

        });

        bookingsTable.appendChild(row);

    });

}


// Search and date filter
function filterBookings() {

    const searchValue = searchInput.value.toLowerCase().trim();

    const selectedDate = dateFilter.value;

    const filteredBookings = allBookings.filter((booking) => {

        const matchesSearch =
            String(booking.customer_name || "").toLowerCase().includes(searchValue) ||
            String(booking.service_name || "").toLowerCase().includes(searchValue) ||
            String(booking.customer_email || "").toLowerCase().includes(searchValue);

        const matchesDate =
            selectedDate === "" || booking.booking_date === selectedDate;

        return matchesSearch && matchesDate;

    });

    displayBookings(filteredBookings);

}


// Search input event
searchInput.addEventListener("input", filterBookings);


// Date filter event
dateFilter.addEventListener("change", filterBookings);


// Refresh button event
refreshButton.addEventListener("click", () => {

    searchInput.value = "";
    dateFilter.value = "";

    loadBookings();

});


// Load bookings when page opens
loadBookings();


// ======================================
// 1. GET HTML ELEMENTS
// ======================================

console.log("ServiceBook App Version 3 Loaded");

const serviceList = document.getElementById("service-list");
const searchInput = document.getElementById("search-input");
const slotFilter = document.getElementById("slot-filter");
const fileStatus = document.getElementById("file-status");

const bookingSection = document.getElementById("booking");
const bookingDetails = document.getElementById("booking-details");

const customerName = document.getElementById("customer-name");
const customerEmail = document.getElementById("customer-email");
const customerPhone = document.getElementById("customer-phone");
const bookingDate = document.getElementById("booking-date");

const bookingSlot = document.getElementById("booking-slot");
const confirmBooking = document.getElementById("confirm-booking");
const bookingMessage = document.getElementById("booking-message");


// ======================================
// 2. STORE SERVICES
// ======================================

let allServices = [];
let selectedService = null;


// ======================================
// 3. SET MINIMUM BOOKING DATE
// ======================================

const today = new Date();

const localDate =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

bookingDate.min = localDate;


// ======================================
// 4. LOAD SERVICES FROM CSV FILE
// ======================================

async function loadServices() {

    try {

        const response = await fetch("data/practice-data.csv");

        if (!response.ok) {
            throw new Error("CSV file could not be loaded.");
        }

        const csvText = await response.text();

        const rows = csvText.trim().split(/\r?\n/);

        allServices = rows.slice(1)
            .filter(row => row.trim() !== "")
            .map(row => {

                const columns = row.split(",");

                return {
                    serviceId: columns[1]?.trim(),
                    name: columns[2]?.trim(),
                    duration: columns[3]?.trim(),
                    price: columns[4]?.trim(),
                    slot: columns[5]?.trim()
                };

            });

        fileStatus.textContent =
            "CSV File Imported Successfully!";

        fileStatus.style.color = "green";

        displayServices(allServices);

    } catch (error) {

        fileStatus.textContent =
            "CSV File Import Failed!";

        fileStatus.style.color = "red";

        serviceList.textContent =
            "Unable to load services. Please check CSV file.";

        console.error(error);

    }

}


// ======================================
// 5. DISPLAY SERVICE CARDS
// ======================================

function displayServices(services) {

    serviceList.innerHTML = "";

    if (services.length === 0) {
        serviceList.textContent = "No services found.";
        return;
    }

    services.forEach(service => {

        const card = document.createElement("div");
        card.className = "service-card";

        const name = document.createElement("h3");
        name.textContent = service.name;

        const id = document.createElement("p");
        id.textContent = "Service ID: " + service.serviceId;

        const duration = document.createElement("p");
        duration.textContent =
            "Duration: " + service.duration + " minutes";

        const price = document.createElement("p");
        price.textContent = "Price: " + service.price;

        const slot = document.createElement("p");
        slot.textContent = "Available Slot: " + service.slot;

        const bookButton = document.createElement("button");
        bookButton.textContent = "Book Now";

        bookButton.addEventListener("click", () => {
            bookService(service);
        });

        card.append(name, id, duration, price, slot, bookButton);

        serviceList.appendChild(card);

    });

}


// ======================================
// 6. BOOK SELECTED SERVICE
// ======================================

function bookService(service) {

    selectedService = service;

    bookingSection.hidden = false;

    bookingDetails.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = "Selected Service";

    const name = document.createElement("p");
    name.textContent = "Service Name: " + service.name;

    const id = document.createElement("p");
    id.textContent = "Service ID: " + service.serviceId;

    const duration = document.createElement("p");
    duration.textContent =
        "Duration: " + service.duration + " minutes";

    const price = document.createElement("p");
    price.textContent = "Price: " + service.price;

    bookingDetails.append(heading, name, id, duration, price);

    bookingSlot.value = service.slot;

    bookingMessage.textContent = "";

    bookingSection.scrollIntoView({
        behavior: "smooth"
    });

}


// ======================================
// 7. SEARCH AND FILTER SERVICES
// ======================================

function filterServices() {

    const searchText = searchInput.value.toLowerCase().trim();

    const selectedSlot = slotFilter.value;

    const filteredServices = allServices.filter(service => {

        const matchesSearch =
            service.name.toLowerCase().includes(searchText) ||
            service.serviceId.toLowerCase().includes(searchText) ||
            service.slot.includes(searchText);

        const matchesSlot =
            selectedSlot === "all" ||
            service.slot === selectedSlot;

        return matchesSearch && matchesSlot;

    });

    displayServices(filteredServices);

}


// ======================================
// 8. DISPLAY ERROR MESSAGES
// ======================================

function showMessage(message, color) {

    bookingMessage.textContent = message;
    bookingMessage.style.color = color;

}


// ======================================
// 9. CONFIRM BOOKING
// ======================================

async function confirmBookingDetails() {

    console.log("Backend Booking Function Executed");

    if (!selectedService) {
        showMessage("Please select a service first.", "red");
        return;
    }

    // Get customer details

    const name = customerName.value.trim();
    const email = customerEmail.value.trim();
    const phone = customerPhone.value.trim();
    const date = bookingDate.value;
    const slot = bookingSlot.value;


    // Validate customer name

    if (name.length < 3) {
        showMessage("Please enter a valid name.", "red");
        return;
    }


    // Validate email

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showMessage("Please enter a valid email address.", "red");
        return;
    }


    // Validate phone

    if (!/^\d{10}$/.test(phone)) {
        showMessage("Please enter a valid 10-digit phone number.", "red");
        return;
    }


    // Validate date

    if (!date || date < localDate) {
        showMessage("Please select a valid booking date.", "red");
        return;
    }


    // Validate slot

    if (!slot || slot !== selectedService.slot) {
        showMessage(
            "Please select the available slot for this service.",
            "red"
        );
        return;
    }


    // ==================================
    // 10. PREPARE BOOKING DATA
    // ==================================

    const bookingData = {

        service_id: selectedService.serviceId,
        service_name: selectedService.name,

        customer_name: name,
        customer_email: email,
        customer_phone: phone,

        booking_date: date,
        slot: slot,

        price: Number(selectedService.price)

    };


    // ==================================
    // 11. SEND BOOKING TO FLASK BACKEND
    // ==================================

    confirmBooking.disabled = true;

    showMessage("Saving your booking...", "blue");

    try {

        const response = await fetch(
            "http://127.0.0.1:5000/api/bookings",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(bookingData)
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {

            throw new Error(
                result.message || "Booking could not be saved."
            );

        }


        // ==================================
        // 12. DISPLAY BOOKING SUCCESS
        // ==================================

        bookingMessage.innerHTML = "";

        const heading = document.createElement("h3");
        heading.textContent = "Booking Successful!";

        const bookingId = document.createElement("p");
        bookingId.textContent =
            "Booking ID: " + result.booking_id;

        const customer = document.createElement("p");
        customer.textContent = "Customer Name: " + name;

        const emailDetails = document.createElement("p");
        emailDetails.textContent = "Email: " + email;

        const phoneDetails = document.createElement("p");
        phoneDetails.textContent = "Phone: " + phone;

        const service = document.createElement("p");
        service.textContent =
            "Service: " + selectedService.name;

        const serviceId = document.createElement("p");
        serviceId.textContent =
            "Service ID: " + selectedService.serviceId;

        const bookingDay = document.createElement("p");
        bookingDay.textContent = "Booking Date: " + date;

        const bookingTime = document.createElement("p");
        bookingTime.textContent = "Booking Slot: " + slot;

        const price = document.createElement("p");
        price.textContent = "Price: " + selectedService.price;

        bookingMessage.append(
            heading,
            bookingId,
            customer,
            emailDetails,
            phoneDetails,
            service,
            serviceId,
            bookingDay,
            bookingTime,
            price
        );

        bookingMessage.style.color = "green";


        console.log("Booking Saved Successfully:", result);

    } catch (error) {

        console.error("Booking Error:", error);

        showMessage(
            error.message || "Unable to connect to backend.",
            "red"
        );

    } finally {

        confirmBooking.disabled = false;

    }

}


// ======================================
// 13. EVENT LISTENERS
// ======================================

searchInput.addEventListener("input", filterServices);

slotFilter.addEventListener("change", filterServices);

confirmBooking.addEventListener("click", confirmBookingDetails);


// ======================================
// 14. LOAD SERVICES
// ======================================

loadServices();

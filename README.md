# ServiceBook – Service Booking Website

## 1. Project Overview

ServiceBook is a responsive service booking website that allows customers to browse available services, search and filter services, and book appointments online.

The application uses HTML, CSS, and JavaScript for the frontend, Python Flask for the backend, and SQLite for storing booking information.

## 2. Technologies Used

- HTML5
- CSS3
- JavaScript
- Python
- Flask
- SQLite
- CSV

## 3. Project Features

- Display services from a CSV file.
- Search services by name.
- Filter services by available time slot.
- Book a selected service.
- Validate customer details before booking.
- Store booking information in an SQLite database.
- View booking records in the Admin Dashboard.
- Search and filter bookings.
- Display total bookings and total revenue.
- Responsive design for desktop and mobile devices.

## 4. Project Structure

```text
ServiceBook/
│
├── app.py
├── index.html
├── admin.html
├── bookings.db
│
├── css/
│   ├── style.css
│   └── admin.css
│
├── js/
│   ├── app.js
│   └── admin.js
│
└── data/
    └── practice-data.csv
```

## 5. How to Run the Project

### Step 1: Install Flask

```bash
pip install flask flask-cors
```

### Step 2: Start the Backend

Open the project folder in the terminal and run:

```bash
python app.py
```

Backend runs at:

`http://127.0.0.1:5000`

### Step 3: Start the Frontend

Open another terminal and run:

```bash
python -m http.server 5500
```

Open this URL in your browser:

`http://localhost:5500/index.html`

### Step 4: Open Admin Dashboard

`http://localhost:5500/admin.html`

## 6. Validation Testing

| Test Case | Expected Result | Observed Result |
|---|---|---|
| Valid customer details | Booking should be successful | Booking successful |
| Empty required fields | Validation message should appear | Validation message appeared |
| Invalid email address | Invalid email should be rejected | Validation message appeared |

All three validation tests passed.

## 7. Database

SQLite is used to store customer booking details, including:

- Customer name
- Email
- Phone number
- Service details
- Booking date
- Available slot
- Price

## 8. Assumptions

- Customers must provide valid details to book a service.
- A service must be selected before booking.
- Booking information is stored in the local SQLite database.
- The project uses sample service data provided through a CSV file.

## 9. Limitations

- Online payment functionality is not implemented.
- User registration and login are not implemented.
- Email and SMS booking notifications are not implemented.
- The application currently uses local development servers.

## 10. Future Enhancements

- Customer login and registration.
- Online payment integration.
- Email booking confirmations.
- Booking cancellation and rescheduling.
- Improved admin management features.

## 11. Conclusion

ServiceBook demonstrates a complete service booking workflow using frontend technologies, Python Flask, and SQLite. It provides service discovery, booking validation, database storage, and an admin dashboard.## Screenshots

### Homepage
![Homepage](screenshots/homepage.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

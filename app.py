
from flask import Flask, request, jsonify
import sqlite3

app = Flask(__name__)

DATABASE = "bookings.db"


# 1. Database Connection
def get_db_connection():
    connection = sqlite3.connect(DATABASE)
    return connection


# 2. Create Database and Bookings Table
def init_db():
    connection = get_db_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            service_id TEXT NOT NULL,
            service_name TEXT NOT NULL,
            customer_name TEXT NOT NULL,
            customer_email TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            booking_date TEXT NOT NULL,
            slot TEXT NOT NULL,
            price REAL NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


# 3. Enable CORS
@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"

    return response


# 4. Home Route
@app.route("/")
def home():
    return "ServiceBook Backend is Running!"


# 5. Database Check Route
@app.route("/db-check")
def db_check():
    try:
        connection = get_db_connection()
        connection.execute("SELECT 1")
        connection.close()

        return "SQLite Database Connected Successfully!"

    except Exception as error:
        return str(error), 500


# 6. Create New Booking (POST)
@app.route("/api/bookings", methods=["POST", "OPTIONS"])
def create_booking():

    if request.method == "OPTIONS":
        return "", 200

    data = request.get_json(silent=True)

    if not data:
        return jsonify({
            "success": False,
            "message": "Invalid JSON data"
        }), 400

    required_fields = [
        "service_id",
        "service_name",
        "customer_name",
        "customer_email",
        "customer_phone",
        "booking_date",
        "slot",
        "price"
    ]

    for field in required_fields:
        if field not in data or data[field] in (None, ""):
            return jsonify({
                "success": False,
                "message": f"Missing field: {field}"
            }), 400

    connection = None

    try:
        price = float(data["price"])

        connection = get_db_connection()

        cursor = connection.execute("""
            INSERT INTO bookings (
                service_id,
                service_name,
                customer_name,
                customer_email,
                customer_phone,
                booking_date,
                slot,
                price
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            data["service_id"],
            data["service_name"],
            data["customer_name"],
            data["customer_email"],
            data["customer_phone"],
            data["booking_date"],
            data["slot"],
            price
        ))

        booking_id = cursor.lastrowid

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Booking saved successfully!",
            "booking_id": booking_id
        }), 201

    except (ValueError, TypeError):
        return jsonify({
            "success": False,
            "message": "Invalid price"
        }), 400

    except Exception as error:
        return jsonify({
            "success": False,
            "message": str(error)
        }), 500

    finally:
        if connection:
            connection.close()


# 7. View All Saved Bookings (GET)
@app.route("/api/bookings", methods=["GET"])
def get_bookings():

    connection = None

    try:
        connection = get_db_connection()
        connection.row_factory = sqlite3.Row

        bookings = connection.execute("""
            SELECT * FROM bookings
            ORDER BY id DESC
        """).fetchall()

        return jsonify({
            "success": True,
            "total_bookings": len(bookings),
            "bookings": [dict(booking) for booking in bookings]
        }), 200

    except Exception as error:
        return jsonify({
            "success": False,
            "message": str(error)
        }), 500

    finally:
        if connection:
            connection.close()


# 8. Run Flask Server
if __name__ == "__main__":
    init_db()

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )

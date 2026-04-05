from flask import Flask, request, jsonify

# Create Flask app
app = Flask(__name__)

# Home route (for testing)
@app.route("/")
def home():
    return "Python Analytics Service Running Successfully"

# Calculate total route
@app.route("/calculate-total", methods=["POST"])
def calculate_total():
    try:
        data = request.get_json()
        cart_items = data.get("cart", [])

        total = 0
        for item in cart_items:
            price = float(item.get("price", 0))
            quantity = int(item.get("quantity", 1))
            total += price * quantity

        return jsonify({
            "status": "success",
            "total_amount": total,
            "message": "Total calculated successfully using Python service"
        })

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 400


# Run server
if __name__ == "__main__":
    print("Starting Python Analytics Service...")
    app.run(host="127.0.0.1", port=6000, debug=True)
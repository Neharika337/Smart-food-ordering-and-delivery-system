const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");

const app = express();

app.use(cors());
app.use(express.json());

/* Serve HTML files */
app.use(express.static(__dirname));

/* MongoDB Connection */
mongoose.connect("mongodb://127.0.0.1:27017/foodDB")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

/* USER SCHEMA */
const userSchema = new mongoose.Schema({
    email: String,
    password: String
});

const User = mongoose.model("User", userSchema);

/* ORDER SCHEMA */
const orderSchema = new mongoose.Schema({
    email: String,
    items: Array,
    total: Number,
    discount: { type: Number, default: 0 },
    couponCode: { type: String, default: "" },
    finalTotal: Number,
    status: {
        type: String,
        default: "Preparing"
    },
    date: {
        type: Date,
        default: Date.now
    }
});

const Order = mongoose.model("Order", orderSchema);

/* FOOD ITEM SCHEMA */
const foodSchema = new mongoose.Schema({
    name: String,
    price: Number,
    category: String,
    image: String,
    rating: {
        type: String,
        default: "4.0"
    },
    available: {
        type: Boolean,
        default: true
    },
    date: {
        type: Date,
        default: Date.now
    }
});

const Food = mongoose.model("Food", foodSchema);

/* YOUR CREDENTIALS - Same for Admin and Restaurant */
const MY_EMAIL = "neharikadasaripalli@gmail.com";
const MY_PASSWORD = "neha@2004";

/* ---- COUPON DEFINITIONS (server-side) ---- */
const COUPONS = {
    "BIRYANI50":  { type: "percent", value: 50,  minOrder: 0,   desc: "50% OFF on your order" },
    "FREESHIP":   { type: "flat",    value: 50,  minOrder: 200, desc: "₹50 Delivery discount" },
    "BFAST20":    { type: "percent", value: 20,  minOrder: 0,   desc: "20% OFF on your order" },
    "NEWUSER100": { type: "flat",    value: 100, minOrder: 300, desc: "₹100 OFF on orders above ₹300" }
};




/* REGISTER USER */
app.post("/register", async (req, res) => {
    const { email, password } = req.body;
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.json({ message: "User already exists" });
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ email, password: hashedPassword });
        await user.save();
        res.json({ message: "Registered Successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
});




/* LOGIN USER */
app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        if (email === MY_EMAIL && password === MY_PASSWORD) {
            return res.json({ message: "Login Success" });
        }
        const user = await User.findOne({ email });
        if (!user) return res.json({ message: "Invalid Login" });
        const isMatch = await bcrypt.compare(password, user.password);
        if (isMatch) {
            res.json({ message: "Login Success" });
        } else {
            res.json({ message: "Invalid Login" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
});




/* ADMIN LOGIN */
app.post("/admin-login", (req, res) => {
    const { email, password } = req.body;
    if (email === MY_EMAIL && password === MY_PASSWORD) {
        res.json({ message: "Admin Login Success" });
    } else {
        res.json({ message: "Invalid Admin Credentials" });
    }
});




/* RESTAURANT LOGIN */
app.post("/restaurant-login", (req, res) => {
    const { email, password } = req.body;
    if (email === MY_EMAIL && password === MY_PASSWORD) {
        res.json({ message: "Restaurant Login Success" });
    } else {
        res.json({ message: "Invalid Restaurant Credentials" });
    }
});




/* VALIDATE COUPON */
app.post("/validate-coupon", (req, res) => {
    const { code, total } = req.body;
    const coupon = COUPONS[code ? code.toUpperCase() : ""];

    if (!coupon) {
        return res.json({ valid: false, message: "Invalid coupon code" });
    }

    if (total < coupon.minOrder) {
        return res.json({
            valid: false,
            message: `Minimum order ₹${coupon.minOrder} required`
        });
    }

    let discount = 0;
    if (coupon.type === "percent") {
        discount = Math.round(total * coupon.value / 100);
    } else {
        discount = coupon.value;
    }

    res.json({
        valid: true,
        discount,
        finalTotal: total - discount,
        desc: coupon.desc,
        message: `Coupon applied! ${coupon.desc} — You save ₹${discount}`
    });
});




/* PLACE ORDER — now saves discount & coupon info */
app.post("/place-order", async (req, res) => {
    const { email, items, total, discount, couponCode, finalTotal } = req.body;
    try {
        const order = new Order({
            email,
            items,
            total,
            discount:   discount   || 0,
            couponCode: couponCode || "",
            finalTotal: finalTotal !== undefined ? finalTotal : total
        });
        await order.save();
        res.json({ message: "Order Placed Successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
});




/* GET ORDER HISTORY (user) */
app.get("/orders/:email", async (req, res) => {
    const email = req.params.email;
    try {
        const orders = await Order.find({ email });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
});




/* GET ALL ORDERS (admin) */
app.get("/admin/orders", async (req, res) => {
    try {
        const orders = await Order.find().sort({ date: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
});




/* UPDATE ORDER STATUS (admin) */
app.post("/update-status/:id", async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        await Order.findByIdAndUpdate(id, { status });
        res.json({ message: "Status Updated" });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
});




/* GET ALL FOOD ITEMS */
app.get("/foods", async (req, res) => {
    try {
        const foods = await Food.find().sort({ date: -1 });
        res.json(foods);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
});




/* ADD FOOD ITEM */
app.post("/add-food", async (req, res) => {
    const { name, price, category, image, rating } = req.body;
    try {
        const food = new Food({ name, price, category, image, rating });
        await food.save();
        res.json({ message: "Food Added Successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
});




/* TOGGLE FOOD AVAILABILITY */
app.post("/toggle-food/:id", async (req, res) => {
    const { id } = req.params;
    const { available } = req.body;
    try {
        await Food.findByIdAndUpdate(id, { available });
        res.json({ message: "Food Updated" });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
});




/* DELETE FOOD ITEM */
app.delete("/delete-food/:id", async (req, res) => {
    const { id } = req.params;
    try {
        await Food.findByIdAndDelete(id);
        res.json({ message: "Food Deleted" });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
});




/* START SERVER */
app.listen(5000, () => {
    console.log("Server running on http://localhost:5000");
});
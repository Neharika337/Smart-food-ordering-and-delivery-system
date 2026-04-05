# 🍔 Food Menu App

A full-stack food ordering web application built with HTML, CSS, JavaScript, Node.js, Express, and MongoDB.

---

## 🚀 Features

- User Registration & Login (with bcrypt password hashing)
- Browse Food Menu
- Add items to Cart with quantity control
- Place Orders
- View Order History with item details
- Mobile Responsive Design
- Loading Spinners for better UX

---

## 🛠 Tech Stack

| Frontend | Backend | Database |
|----------|---------|----------|
| HTML, CSS, JavaScript | Node.js, Express.js | MongoDB |

---

## 📁 Project Structure

```
food-menu-app/
├── index.html          # Food menu page
├── login.html          # Login page
├── register.html       # Register page
├── cart.html           # Cart page
├── order-history.html  # Order history page
├── server.js           # Backend server
└── package.json        # Dependencies
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/food-menu-app.git
cd food-menu-app
```

### 2. Install dependencies
```bash
npm install express mongoose cors bcrypt
```

### 3. Make sure MongoDB is running
```bash
mongod
```

### 4. Start the server
```bash
node server.js
```

### 5. Open in browser
```
http://localhost:5000/login.html
```

---

## 🔐 Security
- Passwords are hashed using **bcrypt** before storing in the database
- User sessions managed via **localStorage**

---

## 📸 Screenshots

> Add screenshots of your app here

---

## 👨‍💻 Author

Your Name — [GitHub](https://github.com/yourusername)
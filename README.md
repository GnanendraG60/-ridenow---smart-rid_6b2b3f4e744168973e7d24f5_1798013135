# 🚗 RideNow – Smart Ride-Hailing Platform

A full-stack MERN-based ride-hailing application that connects riders with captains (drivers) for convenient and reliable transportation. RideNow includes real-time ride booking, GPS tracking, live notifications, fare estimation, payment confirmation, and account management.

## ✨ Features

### 👤 Rider

| Feature | Description |
|---|---|
| Authentication | JWT-based registration and login |
| Live Map | Displays current GPS location |
| Location Search | Google Maps autocomplete for pickup and destination |
| Ride Booking | Select vehicle type and book rides |
| Fare Estimation | Dynamic fare calculation |
| Ride Tracking | Real-time captain location and ride status |
| Payment | Cash payment confirmation |
| Password Recovery | Email OTP-based password reset |
| Profile Management | View and update profile details |

### 🚘 Captain (Driver)

| Feature | Description |
|---|---|
| Authentication | Separate captain registration and login |
| Live GPS | Real-time location tracking |
| Ride Requests | Receive ride requests instantly |
| Accept / Ignore | Manage incoming ride requests |
| Start Ride | OTP-verified ride initiation |
| Payment Notifications | Receive payment alerts |
| Finish Ride | Confirm payment and complete rides |
| Dashboard | View ride statistics and earnings |
| Password Recovery | Email OTP-based password reset |

### ⚙️ Core System

- **Socket.IO:** Real-time ride requests, notifications, and ride updates.
- **GPS Tracking:** Live captain location broadcasting.
- **Google Maps API:** Location search, distance calculation, and route information.
- **Dynamic Fare Calculation:** Fare estimation based on distance, duration, and vehicle type.
- **Nodemailer:** Email-based OTP delivery.
- **JWT Authentication:** Secure authentication and role-based access.
- **Additional APIs:** Invoices, chat, SOS, availability, administration, and promotional features.

## 🔄 Ride Booking Flow

1. Rider selects pickup and destination.
2. Rider chooses a vehicle and confirms the booking.
3. Nearby captains receive real-time ride requests.
4. Captain accepts the ride.
5. Rider receives a ride-start OTP.
6. Captain verifies the OTP and starts the ride.
7. Rider completes the payment.
8. Captain receives payment confirmation.
9. Captain finishes the ride.
10. Ride statistics are updated.

## 🛠️ Technology Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- GSAP
- Socket.IO Client
- Axios
- React Router
- Remix Icons

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Socket.IO
- JWT
- bcrypt
- Nodemailer
- Google Maps API

## 📁 Project Structure

```text
RideNow/
├── Backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── middlewares/
│   ├── socket.js
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── context/
│   │   └── App.jsx
│   └── package.json
│
├── README.md
└── .gitignore
```

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB
- Google Maps API key
- Gmail SMTP credentials (for OTP functionality)

### 1. Clone the Repository

```bash
git clone https://github.com/GnanendraG60/-ridenow---smart-rid_6b2b3f4e744168973e7d24f5_1798013135.git
cd RideNow
```

### 2. Backend Setup

```bash
cd Backend
npm install
```

Create a `.env` file inside the Backend directory:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_MAPS_API=your_google_maps_api_key

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password
SMTP_FROM="RideNow Support <your_email@gmail.com>"
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_BASE_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

### 4. Access the Application

Open your browser and visit:

```text
http://localhost:5173
```

## 🔐 Environment Variables

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| MONGODB_URI | MongoDB connection string |
| JWT_SECRET | JWT signing secret |
| GOOGLE_MAPS_API | Google Maps API key |
| SMTP_HOST | SMTP server hostname |
| SMTP_PORT | SMTP server port |
| SMTP_USER | Email account |
| SMTP_PASS | Gmail application password |
| SMTP_FROM | Sender display name and email |
| VITE_BASE_URL | Backend API URL |

**Important:** Never commit `.env` files, API keys, passwords, or other sensitive credentials to GitHub.

## 🌟 Additional Modules

RideNow also includes additional functionality through APIs under `/extras`:

- User information (`me`)
- Invoice generation
- Ride-based chat
- SOS functionality
- Captain availability
- Admin management
- Promotional features

The interface provides access to these features through the **More** section.

## 🎯 Project Objectives

- Simplify local transportation booking.
- Provide real-time communication between riders and captains.
- Implement GPS-based ride tracking.
- Demonstrate full-stack MERN development.
- Explore real-time application architecture using Socket.IO.
- Build a scalable foundation for a smart ride-hailing platform.

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Commit your changes.
5. Push your branch.
6. Open a Pull Request.

## 📄 License

This project is available for educational and development purposes. Add an appropriate open-source license before distributing it under specific reuse permissions.

---

**RideNow – Smart Rides. Real-Time Connections.**

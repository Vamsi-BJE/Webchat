# WebChat

WebChat is a full-stack, real-time private messaging application built with the MERN stack (MongoDB, Express.js, React, Node.js) and Socket.IO.  
It allows users to register, log in, add contacts, and engage in one-on-one conversations with live online status indicators, typing notifications, and chat history.

---

## Features

- **User Authentication:** Secure registration and login using JWT (JSON Web Tokens) and bcrypt for password hashing.  
- **Email Verification:** Ensures valid user registration through verification links.  
- **Real-Time Chat:** Instant private messaging powered by Socket.IO.  
- **Contact Management:** Users can add and chat with registered contacts.  
- **Online Presence:** Displays which users are online or their “last seen” time.  
- **Typing Indicators:** Real-time typing feedback during conversations.  
- **Message History:** All messages are stored and retrievable from the database.

---

## Tech Stack

### Backend
- Node.js – JavaScript runtime environment  
- Express.js – Backend web framework  
- MongoDB – NoSQL database for storing users, messages, and contacts  
- Mongoose – ODM for MongoDB  
- Socket.IO – Real-time, bidirectional communication  
- bcryptjs – For password hashing  
- jsonwebtoken (JWT) – For secure user authentication  

### Frontend
- React.js – JavaScript library for building the user interface  
- Axios – HTTP client for API requests  
- socket.io-client – Client-side Socket.IO integration  

---

## Setup and Installation

This project is organized into two folders:  
- `client/` → React frontend  
- `server/` → Node.js + Express backend  

Both must be running simultaneously.

### Backend Setup (`server/`)

1. Navigate to the backend folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```
   The backend will run at: **http://localhost:5000**

---

### Frontend Setup (`client/`)

1. Navigate to the frontend folder:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the React app:
   ```bash
   npm start
   ```
   The frontend will run at: **http://localhost:3000**

---

## Usage

1. Register a new account with a valid email address.  
2. Verify your email through the verification link sent to your inbox.  
3. Log in to access your contacts and start real-time chatting.  

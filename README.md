**WebChat** 
  WebChat is a full-stack, real-time private messaging application built with the MERN stack (MongoDB, Express, React, Node.js) and Socket.IO. 
  
  It allows users to register, log in, add contacts, and engage in one-on-one conversations with live online status indicators and typing notifications.
  
  **FeaturesUser** 
  
    **Authentication**: Secure user registration and login using JWT (JSON Web Tokens).
    
    **Contact Management**: Users can add other registered users to their contact list.
    
    **Real-Time Chat**: Instant private messaging powered by Socket.IO.
    
    **Presence Indicators**: See which contacts are currently online or their "last seen" time.
    
    **Typing Indicators**: See when a contact is actively typing a message.
    
    **Chat History**: All messages are persisted in the database.
    
 **Tech Stack
 
 BackendNode.js**: JavaScript runtime environment
 
    **Express**: Web framework for the server
    
    **MongoDB**: NoSQL database for storing users, messages, and contacts
    
    **Mongoose**: ODM for modeling MongoDB data
    
    **Socket.IO**: Library for real-time, bidirectional communication
    
    **bcryptjs**: For hashing passwords
    
    **jsonwebtoken**: For user authentication (JWT)
    
  **Frontend**
  
    **React**: JavaScript library for building the user interface
    
    **axios**: For making API requests to the backend
    
    **socket.io-client**: Client-side library for Socket.IOSetup and Installation
    
    This project is split into two folders: client (the React frontend) and server (the Node.js backend). You must run both.1. Backend Setup (server/)Navigate to the server folder:cd server
    
  **Install dependencies**: 
  
        **npm install**
        
    **Set up your database **: 
    
      Make sure you have MongoDB running locally or have a MongoDB Atlas connection string.
      
      Update the database connection string in server/config/Database.js.
      
   ** Start the server**:
   
        **  npm start**
        
      The server will run on http://localhost:5000.
      
  2. Frontend Setup (client/)Open a new terminal and navigate to the client folder:cd client
     
    **Install dependencies**: 
    
      **npm install**
      
  **  Start the client**: 
  
       ** npm start**
       
  The React app will open in your browser at http://localhost:3000 for now.
  
  You can now register a new user and start using the app.

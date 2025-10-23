import { useEffect, useState } from "react";
import axios from "axios";
import Auth from "./Auth"; // updated from Login.js
import Chat from "./Chat";

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });// stores logged-in user
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [message, setMessage] = useState("");


  
  // Check backend root route
  useEffect(() => {
    axios.get("http://localhost:5000/")
      .then(res => setMessage(res.data.message))
      .catch(err => console.error("Root API error:", err));
  }, []);

  // If token exists, fetch user profile
  useEffect(() => {
    if (!token) return;

    axios.get("http://localhost:5000/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setUser(res.data))
      .catch(err => {
        console.error("Token invalid or expired:", err);
        localStorage.removeItem("token");
        setToken("");
      });
  }, [token]);

  // Called when login/register succeeds
  const handleAuthSuccess = (userData, token) => {
    setUser(userData);
    setToken(token);
    localStorage.setItem("token", token);
  };

  const handleLogout = () => {
    setUser(null);
    setToken("");
    localStorage.removeItem("token");
  };

  return (
    <div>
      {!user ? (
        <Auth onAuthSuccess={handleAuthSuccess} /> // Show login/register
      ) : (
        <Chat user={user} token={token} onLogout={handleLogout} /> // Show chat
      )}
    </div>
  );
}

export default App;

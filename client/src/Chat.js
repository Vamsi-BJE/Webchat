import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import axios from "axios";

// Initialize socket outside component to persist connection
const socket = io("http://localhost:5000");

// Format last seen timestamp
const formatLastSeen = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const diffSeconds = Math.floor((now - date) / 1000);
  const diffDays = Math.floor(diffSeconds / 86400);

  if (diffSeconds < 60) return "last seen just now";
  if (diffSeconds < 3600) return `last seen ${Math.floor(diffSeconds / 60)}m ago`;
  if (diffDays < 1 && date.getDate() === now.getDate())
    return `last seen today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  if (diffDays < 2 && date.getDate() === now.getDate() - 1)
    return `last seen yesterday at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  return `last seen on ${date.toLocaleDateString()}`;
};

// Format message timestamp
const formatMessageTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};

function Chat({ user, token, onLogout }) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [addContactUsername, setAddContactUsername] = useState("");
  const [error, setError] = useState("");
  const [receiver, setReceiver] = useState(null);
  const [isTyping, setIsTyping] = useState(false);


  
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const socketRef = useRef(null);

      useEffect(() => {
      socketRef.current = io("http://localhost:5000");
      const socket = socketRef.current;
      
      if (user) socket.emit("join", user.id);

      return () => socket.disconnect();
      }, [user]);


  // Fetch contacts and handle socket events
  useEffect(() => {
    if (!user) return;

    // Join socket room
    socketRef.current.emit("join", user.id);

    // Fetch contacts
    const fetchContacts = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/contacts", {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log("Contacts loaded:", res.data); // DEBUG: Check contacts
        setContacts(res.data);
      } catch (err) {
        console.error("Failed to fetch contacts", err);
        setError("Could not load contacts.");
      }
    };
    fetchContacts();

    // Socket listeners
    socketRef.current.on("receiveMessage", (newMessage) => {
      console.log("Received new message:", newMessage); // DEBUG: Check incoming message
      if (
        receiver &&
        (newMessage.sender.toString() === receiver._id || newMessage.sender.toString() === user.id)
      ) {
        setMessages((prev) => [...prev, newMessage]);
      }
    });

    socketRef.current.on("loadMessages", (loadedMessages) => {
      console.log("Loaded chat history:", loadedMessages); // DEBUG: Check loaded messages
      setMessages(loadedMessages);
    });

 socketRef.current.on("contactStatus", ({ userId, online, lastSeen }) => {
setContacts((prev) =>
prev.map((c) =>
c._id === userId ? { ...c, online, lastSeen } : c
        )
      );
    });

    socketRef.current.on("typing", ({ senderId }) => {
      if (receiver && senderId === receiver._id) setIsTyping(true);
    });

    socketRef.current.on("stopTyping", ({ senderId }) => {
      if (receiver && senderId === receiver._id) setIsTyping(false);
    });

    return () => {
      socket.off("receiveMessage");
      socket.off("loadMessages");
      socket.off("contactStatus");
      socket.off("typing");
      socket.off("stopTyping");
    };
  }, [user, token, receiver]);

  // Fetch messages when receiver changes
  useEffect(() => {
    const socket = socketRef.current;
    if (receiver && socket) {
      socketRef.current.emit("getMessages", { userId: user.id, friendId: receiver._id });
    } else {
      setMessages([]);
    }
  }, [receiver, user.id]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Add contact
  const handleAddContact = async (e) => {
    e.preventDefault();
    if (!addContactUsername.trim()) return;
    setError("");

    try {
      const res = await axios.post(
        "http://localhost:5000/api/contacts/add",
        { username: addContactUsername }, // now send username
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setContacts([...contacts, res.data.contact]);
      setAddContactUsername("");
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to add contact.");
    }
  };

  // Send message
  const sendMessage = () => {
    if (!message.trim() || !receiver) return;

    const messageData = {
      sender: user.id,
      receiver: receiver._id,
      text: message,
    };
    console.log("Sending message:", messageData); // DEBUG: Check sent message
    socketRef.current.emit("sendMessage", messageData);
    setMessage("");
  };

  // Handle typing
  const handleTyping = (e) => {
    setMessage(e.target.value);
    if (!receiver) return;

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    socketRef.current.emit("typing", { senderId: user.id, receiverId: receiver._id });

    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current.emit("stopTyping", { senderId: user.id, receiverId: receiver._id });
    }, 2000);
  };

  return (
    <div style={{ display: "flex", height: "95vh", fontFamily: "Arial, sans-serif", border: "1px solid #ccc" }}>
      {/* Contacts Sidebar */}
      <div style={{ width: "30%", borderRight: "1px solid #ccc", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "10px", borderBottom: "1px solid #ccc" }}>
          <h3>Welcome, {user.username}</h3>
          <button onClick={onLogout}>Logout</button>
        </div>

        <div style={{ padding: "10px" }}>
          <h4>Add Contact</h4>
          <form onSubmit={handleAddContact}>
            <input
              type="text"
              value={addContactUsername}
              onChange={(e) => setAddContactUsername(e.target.value)}
              placeholder="Enter contact's username"
              style={{ width: "calc(100% - 10px)", padding: "5px" }}
             />
            <button type="submit" style={{ width: "100%", marginTop: "5px" }}>Add</button>
           </form>
          {error && <p style={{ color: "red", fontSize: "12px" }}>{error}</p>}
        </div>

        <div style={{ flex: 1, overflowY: "auto" }}>
          <h4 style={{ padding: "0 10px" }}>Contacts</h4>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {contacts.map((contact) => (
              <li
               key={contact._id}
                onClick={() => setReceiver(contact)}
                style={{
                  padding: "10px",
                  cursor: "pointer",
                  backgroundColor: receiver?._id === contact._id ? "#e0e0e0" : "transparent"
               }}
              >
                {contact.username} {contact.online ? "(Online)" : formatLastSeen(contact.lastSeen)}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Chat Area */}
      <div style={{ width: "70%", display: "flex", flexDirection: "column" }}>
       {receiver ? (
          <>
            <div style={{ padding: "10px", borderBottom: "1px solid #ccc", backgroundColor: "#f5f5f5" }}>
              <strong>Chat with {receiver.username}</strong>
              {isTyping && <span style={{ fontSize: "12px", marginLeft: "10px" }}>typing...</span>}
           </div>

            <div style={{ flex: 1, padding: "10px", overflowY: "auto", display: "flex", flexDirection: "column" }}>
              {messages.map((msg) => (
                <div
                  key={msg._id}
                  style={{
                    alignSelf: msg.sender.toString() === user.id ? "flex-end" : "flex-start",
                   backgroundColor: msg.sender.toString() === user.id ? "#dcf8c6" : "#fff",
                    padding: "8px",
                    borderRadius: "7px",
                    marginBottom: "5px",
                    maxWidth: "60%"
                 }}
                >
                  <div style={{ fontSize: "11px", color: "#888", textAlign: "right" }}>
                    {formatMessageTime(msg.timestamp)}
                  </div>
                  <strong>{msg.sender.toString() === user.id ? "You" : receiver.username}:</strong> {msg.text}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div style={{ padding: "10px", borderTop: "1px solid #ccc" }}>
              <input
                type="text"
                value={message}
                onChange={handleTyping}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Type a message..."
                style={{ width: "calc(100% - 80px)", padding: "8px" }}
              />
              <button onClick={sendMessage} style={{ width: "70px", padding: "8px" }}>Send</button>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
           <p>Select a contact to start chatting.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Chat;


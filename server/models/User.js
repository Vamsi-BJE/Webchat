import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true }, // Username for login & display
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Hashed password
  contacts: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Friends/contacts
  online: { type: Boolean, default: false },
  lastSeen: { type: Date, default: null },
  verified: { type: Boolean, default: false },
  verificationToken: { type: String },
}, { timestamps: true }); // createdAt, updatedAt

export default mongoose.model("User", userSchema);


require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./src/models/User");

const makeAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (!email) {
      throw new Error("ADMIN_EMAIL is missing from your .env file");
    }

    const user = await User.findOne({ email });

    if (!user) {
      throw new Error(
        "User not found. Register this account on the website first."
      );
    }

    user.role = "admin";
    await user.save();

    console.log(`Admin access granted to ${user.email}`);
  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

makeAdmin();

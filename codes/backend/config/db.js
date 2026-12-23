const mongoose = require("mongoose");

const RETRY_DELAY_MS = 5000;

// Log connection state changes so they show up in the Render logs.
mongoose.connection.on("connected", () => console.log("MongoDB connected"));
mongoose.connection.on("disconnected", () =>
  console.warn("MongoDB disconnected, the driver will try to reconnect")
);
mongoose.connection.on("error", (err) =>
  console.error("MongoDB connection error:", err.message)
);

// Connect to MongoDB without killing the process when the first attempt fails.
// Before this change a single failed connection (Atlas slow to wake up, a
// network blip on a cold start) called process.exit(1), which Render reports
// as "Exited with status 1". Now we keep the HTTP server up and retry.
const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.error(
      "MONGODB_URI is not set. Add it in the service's environment variables."
    );
    return;
  }

  for (let attempt = 1; ; attempt++) {
    try {
      await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 10000,
      });
      return;
    } catch (error) {
      console.error(
        `MongoDB connection attempt ${attempt} failed: ${error.message}. Retrying in ${RETRY_DELAY_MS / 1000}s`
      );
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
};

module.exports = connectDB;

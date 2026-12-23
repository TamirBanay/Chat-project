require("dotenv").config();
const server = require("./app");
// Log unexpected async errors instead of letting one bad request crash the
// whole server (Node exits on an unhandled rejection by default).
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});

const PORT = process.env.PORT || 4001;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

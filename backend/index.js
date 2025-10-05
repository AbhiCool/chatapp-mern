const dotenv = require("dotenv");
dotenv.config();
const http = require("http");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();
const connectDb = require("./config/db");
const userRoutes = require("./routes/user.routes");
const messageRoutes = require("./routes/message.routes");
const errorHandler = require("./middlewares/errorHandler");
const { initSocketServer } = require("./config/socketio");
connectDb();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    credentials: true,
    origin: process.env.CLIENT_URL,
  })
);
app.use(cookieParser());

const server = http.createServer(app);

initSocketServer(server);

app.use("/api/v1/user", userRoutes);
app.use("/api/v1/message", messageRoutes);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

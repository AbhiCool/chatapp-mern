const UserModel = require("../models/User.model");
const MessageModel = require("../models/Message.model");
const cloudinary = require("../config/cloudinary");
const path = require("path");
const fsp = require("fs/promises");
const { getReceiverSocketId, io } = require("../config/socketio");
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await UserModel.find({
      _id: { $ne: req.user._id },
    }).select("-password");

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      users,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMessages = async (req, res, next) => {
  try {
    const receiverId = req.params.id;

    if (!receiverId) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const receiver = await UserModel.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "Invalid receiver id",
      });
    }
    const messages = await MessageModel.find({
      $or: [
        {
          senderId: req.user._id,
          receiverId: receiverId,
        },
        {
          senderId: receiverId,
          receiverId: req.user._id,
        },
      ],
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      message: "Messages fetched successfully",
      messages,
    });
  } catch (error) {
    next(error);
  }
};

exports.sendMessage = async (req, res, next) => {
  try {
    console.log(req.body);
    const { receiverId, text } = req.body;

    console.log(receiverId, text, req.file);
    if (!receiverId) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const receiver = await UserModel.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "Invalid receiver id",
      });
    }
    if (!text && !req.file) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }
    let media = "";
    if (req.file) {
      const newPath = req.file.path + path.extname(req.file.originalname);
      await fsp.rename(req.file.path, newPath);
      const result = await cloudinary.uploader.upload(newPath, {
        folder: "CHAT_APP_MEDIA",
        resource_type: "auto",
        transformation: [
          {
            width: 500,
            height: 500,
            crop: "limit",
          },
          {
            quality: "auto",
          },
          {
            fetch_format: "auto",
          },
        ],
      });
      media = result.secure_url;
      await fsp.unlink(newPath);
    }

    const message = await MessageModel.create({
      senderId: req.user._id,
      receiverId,
      text,
      media,
    });

    const receiverSocketId = getReceiverSocketId(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", message);
    }

    return res.status(200).json({
      success: true,
      message: "Message sent successfully",
      message,
    });
  } catch (error) {
    next(error);
  }
};

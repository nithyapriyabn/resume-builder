import express from "express";
import {
    registerUser,
    loginUser,
    getUserById,
    getUserResumes,
} from "../controllers/userController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
const userRoutes = express.Router();

userRoutes.post("/register", registerUser);
userRoutes.post("/login", loginUser);
userRoutes.get("/data", authMiddleware, getUserById);
userRoutes.get("/resumes", authMiddleware, getUserResumes);

export default userRoutes;
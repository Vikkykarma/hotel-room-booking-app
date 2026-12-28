import express from "express";
import { GetAllRoom } from "../controllers/RoomController.js";
import { UserAuth } from "../middleware/UserAuth.js";

const router = express.Router();


router.get('/getrooms', GetAllRoom)

export default router;
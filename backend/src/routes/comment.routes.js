import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { addComment, getTicketComments } from "../controllers/comment.controller.js";

const router = Router();

router.route("/number/:ticketNumber/comments")
    .get(verifyJWT, getTicketComments)
    .post(verifyJWT, addComment);

export default router
import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware";
import { createTicket, getAllTickets, getTicketById, updateTicketDetails, assignTicket, updateTicketPriority, updateTicketStatus} from "../controllers/ticket.controller";

const router = Router();

router.route("/").post(verifyJWT, createTicket);
router.route("/").get(verifyJWT, getAllTickets);
router.route("/:ticketId").get(verifyJWT, getTicketById);
router.route("/:ticketId").patch(verifyJWT,updateTicketDetails);
router.route("/:ticketId/assign").patch(verifyJWT,assignTicket);
router.route("/:ticketId/priority").patch(verifyJWT,updateTicketPriority);
router.route("/:ticketId/status").patch(verifyJWT, updateTicketStatus);

export default router;
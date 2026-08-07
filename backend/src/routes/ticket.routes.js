import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createTicket, getAllTickets, getTicketById, updateTicketDetails, assignTicket, updateTicketPriority, updateTicketStatus, getDashboardStats} from "../controllers/ticket.controller.js";

const router = Router();

// Always remember to keep Dashboard before :ticketId routes!!!
router.route("/dashboard/stats")
    .get(verifyJWT, getDashboardStats);

// Tickets
router.route("/")
    .post(verifyJWT, createTicket)
    .get(verifyJWT, getAllTickets);

router.route("/:ticketId")
    .get(verifyJWT, getTicketById)
    .patch(verifyJWT, updateTicketDetails);

router.route("/:ticketId/assign")
    .patch(verifyJWT, assignTicket); 

router.route("/:ticketId/priority")
    .patch(verifyJWT, updateTicketPriority);

router.route("/:ticketId/status")
    .patch(verifyJWT, updateTicketStatus);


export default router;
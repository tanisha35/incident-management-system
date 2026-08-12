import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createTicket, getAllTickets, getTicketByNumber, updateTicketDetails, assignTicket, updateTicketPriority, updateTicketStatus, getDashboardStats} from "../controllers/ticket.controller.js";

const router = Router();

// Always remember to keep Dashboard before :ticketId routes!!!
router.route("/dashboard/stats")
    .get(verifyJWT, getDashboardStats);

// Tickets
router.route("/")
    .post(verifyJWT, createTicket)
    .get(verifyJWT, getAllTickets);

router.route("/number/:ticketNumber")
    .get(verifyJWT, getTicketByNumber)
    .patch(verifyJWT, updateTicketDetails);

router.route("/number/:ticketNumber/assign")
    .patch(verifyJWT, assignTicket); 

router.route("/number/:ticketNumber/priority")
    .patch(verifyJWT, updateTicketPriority);

router.route("/number/:ticketNumber/status")
    .patch(verifyJWT, updateTicketStatus);


export default router;
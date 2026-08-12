import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Ticket } from "../models/ticket.model.js";
import { Comment } from "../models/comment.model.js";

const addComment = asyncHandler(async (req, res) => {
    const {ticketNumber} = req.params;
    const {message} = req.body;

    if(!message || message.trim()===""){
        throw new ApiError(400, "Comment cannot be empty");
    }

    const ticket = await Ticket.findOne({
        ticketNumber
    });

    if(!ticket){
        throw new ApiError(404, "Ticket not found");
    }

    //Customer
    if(req.user.role === "Customer" && ticket.createdBy.toString()!==req.user._id.toString()){
        throw new ApiError(403, "You are not authorised to comment on this ticket");
    }

    //Support Engineer
    if(req.user.role === "Support Engineer" && ticket.assignedTo && ticket.assignedTo.toString()!==req.user._id.toString()){
        throw new ApiError(403, "You are not authorised to comment on this ticket");
    }

    const comment = await Comment.create({
        ticket: ticket._id,
        user: req.user._id,
        message: message.trim()
    });

    return res.status(201).json(
        new ApiResponse(
            201,
            comment,
            "Comment added successfully"
        )
    );
})

const getTicketComments = asyncHandler(async(req, res) => {
    const {ticketNumber} = req.params;
    const ticket = await Ticket.findOne({
        ticketNumber
    });

    if(!ticket){
        throw new ApiError(404, "Ticket not found");
    }
    //Customer
    if(req.user.role === "Customer" && ticket.createdBy.toString()!==req.user._id.toString()){
        throw new ApiError(403, "You are not authorised to view comments");
    }

    //Support Engineer
    if(req.user.role === "Support Engineer" && ticket.assignedTo && ticket.assignedTo.toString()!==req.user._id.toString()){
        throw new ApiError(403, "You are not authorised to view comments");
    }

    const comments = await Comment.find({
        ticket:ticket._id
    })
    .populate("user", "fullName email role")
    .sort({createdAt:1});

    return res.status(200).json(
        new ApiResponse(
            200,
            comments,
            "Comments on the ticket fetched successfully"
        )
    );
});

export {addComment, getTicketComments};

import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Ticket } from "../models/ticket.model.js";
import { User } from "../models/user.model.js";
import { Counter } from "../models/counter.model.js";
const createTicket = asyncHandler(async(req, res)=>{
    const {title, description, category} = req.body;
    if(category && ![
    "Network",
    "Hardware",
    "Software",
    "Account",
    "Other"
    ].includes(category)){
    throw new ApiError(
        400,
        "Invalid category"
    );
    }

    if([title, description,].some((field)=>!field || field.trim()==="")){
        throw new ApiError(400, "Title and Description are required");
    }

    const existingTicket = await Ticket.findOne({
        createdBy: req.user._id,
        title: title.trim(),
        status:{
            $in:["Open", "In Progress"]
        }
    });

    if(existingTicket){
        throw new ApiError(409, "You already have an active ticket for this issue");
    }

    const counter=await Counter.findOneAndUpdate(
        {name: "ticket"},
        {$inc:{sequence:1}},
        {
            new:true,
            upsert:true
        }
    );

    const ticketNumber = `INC${counter.sequence}`;
    
    const ticket = await Ticket.create({
        ticketNumber,
        title: title.trim(),
        description: description.trim(),
        category,
        createdBy:req.user._id
    });

    if(!ticket){
        throw new ApiError(500,"Something went wrong while creating the ticket");
    }

    return res.status(201).json(
        new ApiResponse(
            201,
            ticket,
            "Ticket created successfully"
        )
    );
})

const getAllTickets = asyncHandler(async(req,res)=>{
    let tickets;

    if(req.user.role==="Customer"){
        tickets = await Ticket.find({
            createdBy: req.user._id
        })
        .populate("createdBy", "fullName email")
        .populate("assignedTo", "fullName email")
    }

    else if(req.user.role==="Support Engineer"){
        tickets = await Ticket.find({
            $or:[
                {assignedTo: req.user._id},
                {assignedTo: null}
            ]
        })
        .populate("createdBy", "fullName email")
        .populate("assignedTo", "fullName email")
    }
    else if (req.user.role === "Admin") {

        tickets = await Ticket.find()
        .populate("createdBy", "fullName email")
        .populate("assignedTo", "fullName email");

    }

    else {
        throw new ApiError(403, "Unauthorized role");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            tickets,
            "Tickets fetched successfully"
        )
    );

})

const getTicketByNumber= asyncHandler(async(req,res)=>{
    const {ticketNumber}=req.params
    const ticket=await Ticket.findOne({
        ticketNumber:ticketNumber
    })
        .populate("createdBy", "fullName email")
        .populate("assignedTo", "fullName email");
    if(!ticket){
        throw new ApiError(404, "Ticket not found");
    }

    if(req.user.role === "Customer" && ticket.createdBy._id.toString() !==req.user._id.toString()){
        throw new ApiError(403, "You are not authorized to view this ticket");
    }

    else if(req.user.role==="Support Engineer" && ticket.assignedTo && ticket.assignedTo._id.toString()!==req.user._id.toString()){
        throw new ApiError(403, "You are not authorized to view this ticket");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            ticket,
            "Ticket fetched successfully"
        )
    );
})

const updateTicketDetails = asyncHandler(async (req, res) => {

    const { ticketNumber } = req.params;
    const { title, description, category } = req.body;

    if(
        (!title || title.trim()==="") &&
        (!description || description.trim()==="") &&
        (!category || category.trim()==="")
    ){
        throw new ApiError(
            400,
            "At least one valid field is required to update"
        );
    }

    const ticket=await Ticket.findOne({
        ticketNumber:ticketNumber
    })

    if (!ticket) {
        throw new ApiError(404, "Ticket not found");
    }

    if (req.user.role !== "Customer") {
        throw new ApiError(
            403,
            "Only customers can update ticket details"
        );
    }

    if (ticket.createdBy.toString() !== req.user._id.toString()) {
        throw new ApiError(
            403,
            "You are not authorised to update this ticket"
        );
    }

    if (ticket.status !== "Open") {
        throw new ApiError(
            400,
            "Only open tickets can be updated"
        );
    }

    if(category){
        const allowedCategories=[
            "Network",
            "Hardware",
            "Software",
            "Account",
            "Other"
        ];

        if(!allowedCategories.includes(category.trim())){
            throw new ApiError(
                400,
                "Invalid category"
            );
        }

        ticket.category = category.trim();
    }


    if (title) {
        ticket.title = title.trim();
    }

    if (description) {
        ticket.description = description.trim();
    }


    await ticket.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            ticket,
            "Ticket updated successfully"
        )
    );

});

const assignTicket = asyncHandler(async (req, res) => {
    const {ticketNumber}=req.params;
    const {assignedTo} = req.body;

    if(req.user.role !== "Admin"){
        throw new ApiError(403, "Only admin can assign tickets");
    }

    const ticket = await Ticket.findOne({
        ticketNumber
    });
    if(!ticket){
        throw new ApiError(404, "Ticket not found");       
    }

    if(ticket.assignedTo){
        throw new ApiError(400, "Ticket is already assigned");
    }

    const eng=await User.findById(assignedTo);

    if(!eng){
        throw new ApiError(404, "Support engineer not found");
    }

    if(eng.role!=="Support Engineer"){
        throw new ApiError(400, "Ticket can only be assigned to a Support Engineer");
    }

    ticket.assignedTo = eng._id;
    ticket.status="In Progress";

    
    await ticket.save();

    await ticket.populate(
    "assignedTo",
    "fullName email"
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            ticket,
            "Ticket assigned successfully"
        )
    );


})

const updateTicketPriority = asyncHandler(async (req, res) => {
    const {ticketNumber} = req.params;
    const {priority} = req.body;

    const allowedPriorities=[
        "Low",
        "Medium",
        "High",
        "Critical"
    ];

    if(!allowedPriorities.includes(priority)){
        throw new ApiError(400, "Invalid Priority");
    }

    const ticket = await Ticket.findOne({
        ticketNumber
    });

    if(!ticket){
        throw new ApiError(404, "Ticket not found");
    }

    if(req.user.role !== "Support Engineer" && req.user.role!=="Admin"){
        throw new ApiError(403, "You are not authorised to change priority");
    }

    if(req.user.role === "Support Engineer"){
        if(!ticket.assignedTo){
            throw new ApiError(400, "Ticket is not assigned yet");
        }

        if(ticket.assignedTo.toString()!== req.user._id.toString()){
            throw new ApiError(403, "you are not assigned to this ticket");
        }
    }

    if (ticket.priority === priority) {
    throw new ApiError(
        400,
        "Ticket already has this priority"
    );
}

    ticket.priority=priority;
    await ticket.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            ticket,
            "Priority updated successfully"
        )
    )
})


const updateTicketStatus = asyncHandler(async (req, res) => {
    const {ticketNumber}=req.params;
    const {status}=req.body;

    const allowedStatus = ["Open", "In Progress", "Resolved", "Closed"];

    if(!allowedStatus.includes(status)){
        throw new ApiError(400, "Invalid status");
    }

    const ticket = await Ticket.findOne({
        ticketNumber
    });
    
    if(!ticket){
        throw new ApiError(404, "Ticket not found");
    }

    if(req.user.role!=="Support Engineer" && req.user.role!=="Admin"){
        throw new ApiError(403, "You are not authorised to update ticket status");
    }

    if(req.user.role==="Support Engineer"){
        if(!ticket.assignedTo){
            throw new ApiError(400, "Ticket is not assigned yet");
        }

        if(ticket.assignedTo.toString()!==req.user._id.toString()){
            throw new ApiError(403, "You are not assigned to this ticket");
        }
    }

    const validTransitions ={
        "Open": ["In Progress"],
        "In Progress": ["Resolved"],
        "Resolved": ["Closed"],
        "Closed": []

    }

    if (ticket.status === status) {
        throw new ApiError(400, "Ticket already has this status");
    }

    if(!validTransitions[ticket.status].includes(status)){
        throw new ApiError(400, `Cannot change status from ${ticket.status} to ${status}` )
    }

    ticket.status=status;

    await ticket.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            ticket,
            "Ticket status updated successfully."
        )
    )

})

//STILL NEEDS TO BE OPTIMISED || CAN USE MONGODB AGGREGATION PIPELINE ($group)

const getDashboardStats = asyncHandler(async (req, res) => {
    let filter={};

    if(req.user.role==="Customer"){
        filter.createdBy=req.user._id;
    }
    else if (req.user.role === "Support Engineer") {
        filter.assignedTo = req.user._id;
    }

    const totalTickets = await Ticket.countDocuments(filter);

    const openTickets = await Ticket.countDocuments({
        ...filter,
        status: "Open"
    });

    const inProgressTickets = await Ticket.countDocuments({
        ...filter,
        status: "In Progress"
    });

    const resolvedTickets = await Ticket.countDocuments({
        ...filter,
        status: "Resolved"
    });

    const closedTickets = await Ticket.countDocuments({
        ...filter,
        status: "Closed"
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                totalTickets,
                openTickets,
                inProgressTickets,
                resolvedTickets,
                closedTickets
            },
            "Dashboard statistics fetched successfully"
        )
    )

})


export {createTicket, getAllTickets, getTicketByNumber, updateTicketDetails, assignTicket, updateTicketPriority, updateTicketStatus, getDashboardStats}
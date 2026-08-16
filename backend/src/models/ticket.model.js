import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
    {
        ticketNumber: {
            type: String,
            unique: true,
            required: true,
            index: true
        },

        title:{
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description:{
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        },

        status:{
            type: String,
            enum: ["Open", "In Progress", "Resolved", "Closed"],
            default: "Open"
        },

        priority:{
            type: String,
            enum: ["Low", "Medium", "High", "Critical"],
            default: "Medium"
        },

        category:{
            type: String,
            enum: ["Network", "Hardware", "Software", "Account", "Other"],
            default: "Other"
        },

        createdBy:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        assignedTo:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
            index: true

        },

        

    },
    {
        timestamps: true
    }
)

export const Ticket = mongoose.model("Ticket", ticketSchema);

import mongoose from "mongoose";
import { User } from "./user.model.js";

const ticketSchema = new mongoose.Schema(
    {
        title:{
            type: String,
            required: true,
            trim: true
        },

        description:{
            type: String,
            required: true,
            trim: true
        },

        status:{
            type: String,
            enum: ["Open", "In Progress", "Resolved", "Closed"],
            deafult: "Open"
        },

        priority:{
            type: String,
            enum: ["Low", "Medium", "High", "Critical"],
            priority: "Medium"
        },

        category:{
            type: String,
            enum: ["Network", "Hardware", "Software", "Account", "Other"],
            default: "Other"
        },

        createdBy:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        assignedTo:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null

        },

    },
    {
        timestamps: true
    }
)

export const Ticket = mongoose.model("Ticket", ticketSchema);
import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "../models/user.model.js";

dotenv.config();

const seedAdmin=async()=>{
    try{
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("MongoDB connected");
        const existingAdmin=await User.findOne({role:"Admin"})

        if(existingAdmin){
            console.log("Admin already exists");
            return;
        }

        const admin = await User.create({
            fullName: "System Admin",
            email: "admin@ims.com",
            password: "Admin@123",
            role: "Admin"
        })

        console.log("Admin created successfully");
        console.log(`Email: ${admin.email}`);
    }
    catch(error){
        console.log("error creating admin", error);
    }
    finally{
        await mongoose.disconnect();
    }
}

seedAdmin();


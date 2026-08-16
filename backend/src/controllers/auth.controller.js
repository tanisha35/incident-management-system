import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import { User} from "../models/user.model.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken"

const generateAccessAndRefreshTokens=async(userId)=>{
    try {
        const user=await User.findById(userId);
        if(!user){
            throw new ApiError(404, "User not found");
        }

        const accessToken=user.generateAccessToken();
        const refreshToken=user.generateRefreshToken();

        user.refreshToken=refreshToken;

        await user.save();

        return {accessToken, refreshToken};
    } 
    catch (error) {
        throw new ApiError(
            500, error?.message || "Something went wrong while generating access and refresh tokens"
        );
    }
}

const registerUser=asyncHandler(async(req, res)=>{
    const {fullName, email, password} = req.body;

    if([fullName, email, password].some(
        (field)=> !field || field.trim()==="")
    ){
        throw new ApiError(400, "All fields are required");
    }


    const existingUser=await User.findOne({email:email.trim().toLowerCase()})
    if(existingUser){
        throw new ApiError(409, "User with email already exists");
    }

    const user=await User.create({
        fullName,
        email:email.trim().toLowerCase(),
        password,
        role: "Customer"
    })

    const createdUser=await User.findById(user._id).select("-password -refreshToken");

    if(!createdUser){
        throw new ApiError(500, "Something went wrong while registering the user");

    }

    return res.status(201).json(
        new ApiResponse(
            201,
            createdUser,
            "User registered successfully"
        )
    );
});


const loginUser = asyncHandler(async(req,res)=>{
    const {email, password} = req.body;
    if([email, password].some((field)=>!field || field.trim()==="")){
        throw new ApiError(400, "Email and password are required");
    }

    const user=await User.findOne({
        email:email.trim().toLowerCase()
    });

    if(!user){
        throw new ApiError(404, "User does not exist");
    }

    const isPasswordValid=await user.isPasswordCorrect(password);

    if(!isPasswordValid){
        throw new ApiError(401, "Invalid user credentials");
    }

    const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id);

    const loggedInUser=await User.findById(user._id).select("-password -refreshToken");

    const options={
        httpOnly: true,
        secure:true,
    }

    return res.status(200).cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(200,
            {
                user: loggedInUser, accessToken
            },
            "User logged in Successfully"
        )
    )
})


const logoutUser = asyncHandler(async(req,res)=>{
    await  User.findByIdAndUpdate(
        req.user._id,
        {
            $unset:{
                refreshToken: 1
            }
        },
        {
            new:true
        }
    )

    const options={
        httpOnly: true,
        secure: true
    }

    return res.status(200).clearCookie("accessToken", options).clearCookie("refreshToken", options)
    .json(
        new ApiResponse(200, {}, "User Logged Out Successfully")
    );

});

const refreshAccessToken=asyncHandler(async(req, res)=>{
    const incomingRefreshToken=req.cookies?.refreshToken || req.body.refreshToken;
    if(!incomingRefreshToken){
        throw new ApiError(401, "Unauthorised Request");
    }

    try {
        const decodedToken=jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )

        const user=await User.findById(decodedToken?._id);
        if(!user){
            throw new ApiError(401, "Invalid refresh Token");
        }

       if(incomingRefreshToken!==user.refreshToken){
        throw new ApiError(401, "refresh token is expired or used");
       }

       const options={
        httpOnly: true,
        secure: true,
       };

       const{accessToken, refreshToken: newRefreshToken}=await generateAccessAndRefreshTokens(user._id);

       return res.status(200).cookie("accessToken", accessToken, options)
       .cookie("refreshToken", newRefreshToken, options)
       .json(
        new ApiResponse(200, {
            accessToken,
        },
        "Access token refreshed successfully"
        )
       );
    } 
    catch (error) {
        throw new ApiError(401, "Inavlid or expired refresh Token");
    }
})

const getCurrentUser = asyncHandler(async(req, res)=>{
    return res.status(200).json(
        new ApiResponse(
            200,
            req.user,
            "Current user fetched successfully"
        )
    );
})

const changeCurrentPassword=asyncHandler(async(req, res)=>{
    const{oldPass, newPass}=req.body;
    if (!oldPass || !newPass) {
        throw new ApiError(400, "Both old and new passwords are required");
    }

    if(newPass.length <6){
        throw new ApiError(400, "New password must be at least 6 characters")
    }
    const user=await User.findById(req.user?._id);
    if(!user){
        throw new ApiError(404,"User not found");
    }

    const isPasswordValid = await user.isPasswordCorrect(oldPass);

    if(!isPasswordValid){
        throw new ApiError(400, "Invalid old Password");
    }

    user.password=newPass;

    await user.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            {},
            "Password changed successfully"
        )
    );
})

const updateAccountDetails = asyncHandler(async(req,res)=>{
    const {fullName, email}=req.body;

    if(!fullName || !email){
        throw new ApiError(400, "All fields are required");
    }

    const existingUser = await User.findOne({
        email: email.trim().toLowerCase(),
        _id: { $ne: req.user._id }
    });

    if(existingUser) {
        throw new ApiError(409, "Email already exists");
    }

    const user=await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                fullName,
                email: email.toLowerCase()
            }
        },
        {
            new: true
        }
    ).select("-password -refreshToken");
    return res.status(200).json(
        new ApiResponse(
            200,
            user,
            "Account details updated successfully"
        )
    );
})

const getAllSupportEngineers = asyncHandler(async (req, res) => {
    if(req.user.role !== "Admin"){
        throw new ApiError(403, "Only admin can view support engineers");
    }

    const supportEngineers = await User.find({
        role: "Support Engineer"
    }).select("fullName email")

    return res.status(200).json(
        new ApiResponse(
            200,
            supportEngineers,
            "Support engineers fetched successfully"
        )
    )
})

const createSupportEngineer = asyncHandler(async (req, res) => {
    if(req.user.role!=="Admin"){
        throw new ApiError(403, "Only admin can create support engineers")
    }

    const {fullName, email, password}=req.body;

    if([fullName, email, password].some(
        (field)=> !field || field.trim()==="")
    ){
        throw new ApiError(400, "All fields are required");
    }


    const existingUser=await User.findOne({email:email.toLowerCase()})
    if(existingUser){
        throw new ApiError(409, "User with email already exists");
    
    }
    const supportEngineer=await User.create({
        fullName,
        email:email.trim().toLowerCase(),
        password,
        role: "Support Engineer"
    })

    const createdSupportEngineer=await User.findById(supportEngineer._id).select("-password -refreshToken");

    if(!createdSupportEngineer){
        throw new ApiError(500, "Something went wrong while registering the user");

    }

    return res.status(201).json(
        new ApiResponse(
            201,
            createdSupportEngineer,
            "Support engineer registered successfully"
        )
    );
});


const createAdmin = asyncHandler(async (req, res) => {
    if(req.user.role!=="Admin"){
        throw new ApiError(403, "Only admin can create admins")
    }

    const {fullName, email, password}=req.body;

    if([fullName, email, password].some(
        (field)=> !field || field.trim()==="")
    ){
        throw new ApiError(400, "All fields are required");
    }


    const existingUser=await User.findOne({email:email.toLowerCase()})
    if(existingUser){
        throw new ApiError(409, "User with email already exists");
    
    }
    const admin=await User.create({
        fullName,
        email:email.trim().toLowerCase(),
        password,
        role: "Admin"
    })

    const createdAdmin=await User.findById(admin._id).select("-password -refreshToken");

    if(!createdAdmin){
        throw new ApiError(500, "Something went wrong while registering the user");

    }

    return res.status(201).json(
        new ApiResponse(
            201,
            createdAdmin,
            "Admin registered successfully"
        )
    );
});



export {registerUser, loginUser, logoutUser, refreshAccessToken, getCurrentUser, changeCurrentPassword, updateAccountDetails, getAllSupportEngineers, createSupportEngineer, createAdmin };

























import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import { User} from "../models/user.model.js"
import { ApiResponse } from "../utils/ApiResponse.js";

const generateAccessAndRefreshTokens=async(userId)=>{
    try {
        const user=await User.findOne(userId);

        const accessToken=user.generateAccessToken();
        const refreshToken=user.generateRefreshToken();

        user.refreshToken=refreshToken;

        await user.save({validateBeforeSave:false});

        return {accessToken, refreshToken};
    } 
    catch (error) {
        throw new ApiError(
            500, "Something went wrong while generating access and refresh tokens"
        );
    }
}

const registerUser=asyncHandler(async(req, res)=>{
    const {fullName, email, password, role} = req.body;

    if([fullName, email, password, role].some(
        (field)=> !field || field.trim()==="")
    ){
        throw new ApiError(400, "All fields are required");
    }

    const existingUser=await User.findOne({email:email.toLowerCase()})
    if(existingUser){
        throw new ApiError(409, "User with email already exists");
    }

    const user=await User.create({
        fullName,
        email:email.toLowerCase(),
        password,
        role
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


const loginUser = async((req,res)=>{
    const {email, password} = req.body;
    if([email, passowrd].some((field)=>!field || field.trim()==="")){
        throw new ApiError(400, "Email and password are required");
    }

    const user=await User.findOne({
        email:email.toLowerCase()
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

    return res.status(200).cookie("acceessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(200,
            {
                user: loggedInUser, accessToken, refreshToken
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
        httpsOnly: true,
        secure: true
    }

    return res.status(200).clearCookie("accessToken", options).clearCookie("refreshToken", options)
    .json(
        new ApiResponse(200, {}, "User Logged Out Successfully")
    );
});


export {registerUser, loginUser, logoutUser};

























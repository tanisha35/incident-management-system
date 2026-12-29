import { useState } from "react";
import { registerUser } from "../features/auth/authService";

import { Link } from "react-router-dom";

function Register() {
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);

    const [formData, setFormData] =useState({
    fullName: "",
    email: "",
    password: ""
    });

    const handleSubmit = async(e)=>{
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try{
        const response=await registerUser(formData);
        setMessage(response.message);
        setFormData({
            fullName: "",
            email: "",
            password: ""
        });
        console.log("Registration successful", response);
    }
    catch(error){
        setError(
            error.response?.data?.message || "Registration failed"
        );
    }
    finally {
        setLoading(false);
    }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">

                <h1 className="text-2xl font-bold text-center mb-6">
                    Create an Account
                </h1>

                <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
                    
                    {/* Success message */}
                    {message && (
                        <p className="text-green-600 text-center">
                            {message}
                        </p>
                    )}

                    {/* Error message */}
                    {error && (
                        <p className="text-red-600 text-center">
                    {error}
                        </p>
                    )}


                    <div>
                        <label className="block mb-1 font-medium">
                            Full Name
                        </label>

                        <input
                            type="text"
                            autoComplete="name"
                            placeholder="Enter your full name"
                            value={formData.fullName}
                            onChange={(e)=>
                                setFormData({
                                    ...formData,
                                    fullName: e.target.value
                                })
                            }
                            className="w-full border rounded-md p-2"
                        />
                    </div>

                    <div>
                        <label className="block mb-1 font-medium">
                            Email
                        </label>

                        <input
                            type="email"
                            autoComplete="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={(e)=>
                                setFormData({
                                    ...formData,
                                    email: e.target.value
                                })
                            }
                            className="w-full border rounded-md p-2"
                        />
                    </div>

                    <div>
                        <label className="block mb-1 font-medium">
                            Password
                        </label>

                        <input
                            type="password"
                            autoComplete="new-password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={(e)=>
                                setFormData({
                                    ...formData,
                                    password: e.target.value
                                })
                            }
                            className="w-full border rounded-md p-2"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? "Registering..." : "Register"}
                    </button>
                    <p>
                        Already have an account?{" "}
                        <Link to="/login">Login here</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default Register;
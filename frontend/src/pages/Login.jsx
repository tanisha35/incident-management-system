import { useState } from "react";
import { useDispatch } from "react-redux";
import { login } from "../features/auth/authSlice";
import { loginUser } from "../features/auth/authService";
import { useSelector } from "react-redux";

import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

function Login() {

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const authStatus = useSelector((state) => state.auth);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");
        setLoading(true);

        try {
            const response = await loginUser(formData);
            
            const user = response.data.user;

            dispatch(login(user));

            if (user.role === "Customer") {
                navigate("/customer");
            } else if (user.role === "Support Engineer") {
                navigate("/engineer");
            } else if (user.role === "Admin") {
                navigate("/admin");
            }
            
            setMessage(response.message);

            console.log("Login successful", response);

        } catch (error) {
            setError(
                error.response?.data?.message || "Login failed"
            );
        } finally {
            setLoading(false);
        }
    
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
                <h1 className="text-2xl font-bold text-center mb-6">
                    Login to Your Account
                </h1>

                <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
                    {message && (
                        <p className="text-green-600 text-center">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="text-red-600 text-center">
                            {error}
                        </p>
                    )}

                    <pre className="mt-4 text-sm">
                        {JSON.stringify(authStatus, null, 2)}
                    </pre>
                    <div>
                        <label className="block mb-1 font-medium">
                            Email
                        </label>
                        <input
                            type="email"
                            autoComplete="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={(e) =>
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
                            onChange={(e) =>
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
                        {loading ? "Logging in..." : "Login"}
                    </button>

                    <p>
                        Don't have an account?{" "}
                        <Link to="/register">Register here</Link>
                    </p>

                </form>
            </div>
        </div>
    );
}

export default Login;

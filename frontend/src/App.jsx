import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login, logout, setAuthLoading } from "./features/auth/authSlice";
import { getCurrentUser } from "./features/auth/authService";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./routes/ProtectedRoute";

import { Routes, Route } from "react-router-dom";

import Unauthorized from "./pages/Unauthorized";

import RoleBasedRoute from "./routes/RoleBasedRoute";
import TicketDetails from "./pages/TicketDetails";

import DashboardLayout from "./pages/DashboardLayout";
import Tickets from "./pages/Tickets";
import Profile from "./pages/Profile";

import DashboardHome from "./pages/DashboardHome";

import CustomerLayout from "./pages/Customer/CustomerLayout.jsx";
import CustomerDashboard from "./pages/Customer/CustomerDashboard.jsx";
import MyTickets from "./pages/Customer/MyTickets";
import CreateTicket from "./pages/Customer/CreateTicket";
import CustomerProfile from "./pages/Customer/CustomerProfile";

import EngineerLayout from "./pages/SupportEngineer/EngineerLayout";
import EngineerDashboard from "./pages/SupportEngineer/EngineerDashboard";
import AssignedTickets from "./pages/SupportEngineer/AssignedTickets";
import EngineerProfile from "./pages/SupportEngineer/EngineerProfile";

import AdminLayout from "./pages/Admin/AdminLayout";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import AllTickets from "./pages/Admin/AllTickets";
import ManageUsers from "./pages/Admin/ManageUsers";
import AdminProfile from "./pages/Admin/AdminProfile";

function App() {
    // return <Register />;
    // return <Login/>

    const authLoading = useSelector(
        (state) => state.auth.authLoading
    );
    const dispatch=useDispatch();
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await getCurrentUser();
                dispatch(login(response.data));
            } catch (error) {
                dispatch(logout());
            }
            finally {
                dispatch(setAuthLoading(false));
            }
        }
        checkAuth();
    }, [dispatch]);

    if (authLoading) {
        return <div>Checking authentication...</div>;
    }

    return (
        <Routes>

            {/* Public Routes */}

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />


            {/* Unauthorized Page */}

            <Route
                path="/unauthorized"
                element={<Unauthorized />}
            />


            {/* Role-Based Dashboard Routes */}

            <Route
                path="/customer"
                element={
                    <RoleBasedRoute allowedRoles={["Customer"]}>
                        <CustomerLayout />
                    </RoleBasedRoute>
                }
            >
                <Route index element={<CustomerDashboard />} />
                <Route path="tickets" element={<MyTickets />} />
                <Route path="create-ticket" element={<CreateTicket />} />
                <Route path="profile" element={<CustomerProfile />} />
            </Route>

            <Route
                path="/engineer"
                element={
                    <RoleBasedRoute allowedRoles={["Support Engineer"]}>
                        <EngineerLayout />
                    </RoleBasedRoute>
                }
            >
                <Route index element={<EngineerDashboard />} />
                <Route path="tickets" element={<AssignedTickets />} />
                <Route path="profile" element={<EngineerProfile />} />
            </Route>

            <Route
                path="/admin"
                element={
                    <RoleBasedRoute allowedRoles={["Admin"]}>
                        <AdminLayout />
                    </RoleBasedRoute>
                }
            >
                <Route index element={<AdminDashboard />} />
                <Route path="tickets" element={<AllTickets />} />
                <Route path="users" element={<ManageUsers />} />
                <Route path="profile" element={<AdminProfile />} />
            </Route>


            {/* Protected Dashboard with Nested Routes */}

            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <DashboardLayout />
                    </ProtectedRoute>
                }
            >
                <Route
                    index
                    element={<DashboardHome />}
                />

                <Route
                    path="tickets"
                    element={<Tickets />}
                />

                <Route
                    path="profile"
                    element={<Profile />}
                />
            </Route>


            {/* Protected Ticket Details Route */}

            <Route
                path="/tickets/:ticketNumber"
                element={
                    <ProtectedRoute>
                        <TicketDetails />
                    </ProtectedRoute>
                }
            />


            {/* Catch-All Route */}

            <Route
                path="*"
                element={<Unauthorized />}
            />

        </Routes>
    );
}

export default App;
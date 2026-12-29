
import { Outlet, NavLink } from "react-router-dom";

// NEW: Import custom logout hook
import useLogout from "../../features/auth/useLogout";

function CustomerLayout() {

    // NEW: Initialize logout handler
    const handleLogout = useLogout();

    const navLinkClass = ({ isActive }) =>
        `block rounded-md px-4 py-3 transition-colors ${
            isActive
                ? "bg-blue-600 text-white"
                : "text-slate-300 hover:bg-slate-700 hover:text-white"
        }`;

    return (
        <div className="min-h-screen bg-slate-100">

            {/* Top Navbar */}
            <header className="h-16 bg-slate-900 text-white flex items-center justify-between px-6">

                <h1 className="text-xl font-semibold">
                    IMS | Service Desk
                </h1>

                <div className="flex items-center gap-5">
                    <span className="text-sm">
                        Customer Portal
                    </span>

                    {/* NEW: Logout button */}
                    <button
                        onClick={handleLogout}
                        className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium hover:bg-red-700 transition-colors"
                    >
                        Logout
                    </button>
                </div>

            </header>

            <div className="flex">

                {/* Sidebar */}
                <aside className="w-64 min-h-[calc(100vh-4rem)] bg-slate-800 p-4">

                    <h2 className="text-xs font-semibold text-slate-400 uppercase mb-5">
                        Customer Workspace
                    </h2>

                    <nav className="space-y-2">

                        <NavLink
                            to="/customer"
                            end
                            className={navLinkClass}
                        >
                            Dashboard
                        </NavLink>

                        <NavLink
                            to="/customer/tickets"
                            className={navLinkClass}
                        >
                            My Tickets
                        </NavLink>

                        <NavLink
                            to="/customer/create-ticket"
                            className={navLinkClass}
                        >
                            Create Ticket
                        </NavLink>

                        <NavLink
                            to="/customer/profile"
                            className={navLinkClass}
                        >
                            My Profile
                        </NavLink>

                    </nav>
                </aside>

                {/* Child pages render here */}
                <main className="flex-1 p-8">
                    <Outlet />
                </main>

            </div>
        </div>
    );
}

export default CustomerLayout;

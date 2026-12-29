import { Outlet } from "react-router-dom";

function DashboardLayout() {
    return (
        <div>
            <h1>IMS Dashboard Layout</h1>

            <nav>
                Navbar
            </nav>

            <aside>
                Sidebar
            </aside>

            <main>
                <Outlet />
            </main>
        </div>
    );
}

export default DashboardLayout;
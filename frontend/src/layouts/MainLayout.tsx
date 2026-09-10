import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar.tsx";
import Sidebar from "../components/Sidebar.tsx";

function MainLayout() {
    return (
        <>
            <Navbar />
            <Sidebar />

            <main>
                <Outlet />
            </main>
        </>
    );
}

export default MainLayout;
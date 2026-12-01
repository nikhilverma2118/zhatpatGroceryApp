
import React, { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import axios from "axios";


const UserLayout = ({ children }) => {

    const [address, setAddress] = useState([]);
    const token = JSON.parse(localStorage.getItem("loginToken"));

    const menu = [
        { name: "Dashboard", icon: "🏠", path: "/dashboard" },
        { name: "Products", icon: "🛍️", path: "/products" },
        { name: "My Orders", icon: "📦", path: "/myorder" },
        { name: "Cart", icon: "🛒", path: "/cart" },
        { name: "Profile", icon: "👤", path: "/profile" },

    ];

    // Get Delivery Address
    useEffect(() => {
        const getAddress = async () => {
            try {
                const result = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/get-latest-address`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (result?.data?.success) {
                    setAddress(result?.data?.data || []);
                }


            } catch (error) {
                console.log("Address error:", error);
            }
        };

        getAddress();
    }, []);

    return (
        <div className="user-layout">

            {/* SIDEBAR */}
            <aside className="user-sidebar">

                <div className="user-logo d-flex flex-column gap-2">
                    <img src="/logo.png" alt="JHATPAT Logo" />
                </div>

                <nav className="user-menu">
                    {menu.map((item, index) => (
                        <NavLink
                            key={index}
                            to={item.path}
                            className={({ isActive }) =>
                                `user-menu-link ${isActive ? "active" : ""}`
                            }
                        >
                            <span>{item.icon}</span>
                            {item.name}
                        </NavLink>
                    ))}
                </nav>
                {/* bootom content */}
                <button
                    className="admin-logout"
                    onClick={() => {
                        localStorage.removeItem("loginToken");
                        localStorage.removeItem("role");
                        window.location.href = "/login";
                    }}
                >
                    🚪 Logout
                </button>
            </aside>

            {/* MAIN CONTENT */}
            <div className="user-main">

                {/* NAVBAR */}
                <header className="user-navbar">
                    {/* left section */}
                    <div className="user-greeting">
                        <h5>Hello, {address.fullName || '?'}</h5>
                        <small>Good to see you again!</small>
                    </div>
                    {/* right section */}
                    <div className="user-nav-right">

                        <div className="user-location">
                            📍 {address.label} - {address.pincode || "->"}
                        </div>

                        <Link to='/address' className="user-search text-decoration-none btn btn-outline-danger">
                            Add Address
                        </Link>

                    </div>
                </header>

                {/* PAGE CONTENT */}
                <main className="user-content">
                    {children}
                </main>

            </div>

        </div>
    );
};

export default UserLayout;

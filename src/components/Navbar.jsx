
import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
    ShoppingBag,
    Menu,
    X,
    LogOut,
    Heart
} from "lucide-react";
import { getCartCount } from "../services/cartService";
import "./Navbar.css";

function Navbar() {
    const navigate = useNavigate();

    const [cartCount, setCartCount] = useState(getCartCount());
    const [menuOpen, setMenuOpen] = useState(false);

    const [isLoggedIn, setIsLoggedIn] = useState(() => {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        return Boolean(
            localStorage.getItem("userEmail") || user.email
        );
    });

    useEffect(() => {
        const updateCartCount = () => {
            setCartCount(getCartCount());
        };

        window.addEventListener("cartUpdated", updateCartCount);

        return () => {
            window.removeEventListener("cartUpdated", updateCartCount);
        };
    }, []);

    const closeMenu = () => {
        setMenuOpen(false);
    };

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("userId");
        localStorage.removeItem("userEmail");

        setIsLoggedIn(false);
        closeMenu();

        navigate("/");
    };

    return (
        <header className="navbar">
            <div className="navbar-container">

                {/* Logo */}
                <Link
                    to="/"
                    className="navbar-logo"
                    onClick={closeMenu}
                >
                    ESSENCE
                </Link>

                {/* Navigation Links */}
                <nav
                    className={`navbar-links ${menuOpen ? "navbar-links-open" : ""
                        }`}
                >
                    <NavLink
                        to="/"
                        onClick={closeMenu}
                    >
                        Home
                    </NavLink>

                    <NavLink
                        to="/products"
                        onClick={closeMenu}
                    >
                        Shop
                    </NavLink>

                    {!isLoggedIn && (
                        <NavLink
                            to="/login"
                            onClick={closeMenu}
                        >
                            Login
                        </NavLink>
                    )}

                    {isLoggedIn && (
                        <>
                            {/* Wishlist */}
                            <NavLink
                                to="/wishlist"
                                onClick={closeMenu}
                                className={({ isActive }) =>
                                    isActive ? "active" : ""
                                }
                            >
                                <Heart size={16} />
                                Wishlist
                            </NavLink>

                            {/* My Orders */}
                            <NavLink
                                to="/my-orders"
                                onClick={closeMenu}
                            >
                                My Orders
                            </NavLink>

                            {/* Logout */}
                            <button
                                type="button"
                                className="navbar-logout"
                                onClick={handleLogout}
                            >
                                <LogOut size={15} />
                                Logout
                            </button>
                        </>
                    )}
                </nav>

                {/* Right Actions */}
                <div className="navbar-actions">

                    {/* Cart */}
                    <Link
                        to="/cart"
                        className="navbar-cart"
                        aria-label={`Shopping cart with ${cartCount} items`}
                    >
                        <ShoppingBag size={21} />

                        <span className="cart-count">
                            {cartCount}
                        </span>
                    </Link>

                    {/* Mobile Menu */}
                    <button
                        type="button"
                        className="navbar-menu-toggle"
                        onClick={() =>
                            setMenuOpen((open) => !open)
                        }
                        aria-label="Toggle navigation"
                    >
                        {menuOpen
                            ? <X size={23} />
                            : <Menu size={23} />
                        }
                    </button>

                </div>
            </div>
        </header>
    );
}

export default Navbar;

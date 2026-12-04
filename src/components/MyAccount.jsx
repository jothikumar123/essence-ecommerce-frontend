
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    UserRound, Mail, Phone, Hash, Package, ShoppingBag, LogOut, ArrowRight,
} from "lucide-react";
import { toast } from "react-toastify";
import "./MyAccount.css";

function MyAccount() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const email = localStorage.getItem("userEmail") || user.email;
    const userId = localStorage.getItem("userId") || user.id;

    const isLoggedIn = Boolean(email);

    const fullName = [
        user.firstName,
        user.lastName,
    ].filter(Boolean).join(" ") || "Customer";

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("userId");
        localStorage.removeItem("userEmail");

        toast.success("Logged out successfully");
        navigate("/");
    };

    if (!isLoggedIn) {
        return (
            <main className="my-account-page">
                <div className="my-account-empty">
                    <UserRound size={45} />
                    <h2>Please Login</h2>
                    <p>Login to view your account information.</p>

                    <Link to="/login" className="my-account-primary-button">
                        Login Now
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="my-account-page">
            <div className="my-account-container">

                <div className="my-account-heading">
                    <span className="my-account-eyebrow">
                        YOUR ACCOUNT
                    </span>

                    <h1>My Account</h1>

                    <p>Manage your personal information and purchases.</p>
                </div>

                <section className="my-account-profile-card">
                    <div className="my-account-profile-top">
                        <div className="my-account-avatar">
                            <UserRound size={35} />
                        </div>

                        <div>
                            <span>WELCOME BACK</span>
                            <h2>{fullName}</h2>
                            <p>{email}</p>
                        </div>
                    </div>

                    <div className="my-account-information">
                        <h3>Personal Information</h3>

                        <div className="my-account-info-grid">
                            <div className="my-account-info-item">
                                <div className="my-account-info-icon">
                                    <UserRound size={19} />
                                </div>

                                <div>
                                    <span>Full Name</span>
                                    <strong>{fullName}</strong>
                                </div>
                            </div>

                            <div className="my-account-info-item">
                                <div className="my-account-info-icon">
                                    <Mail size={19} />
                                </div>

                                <div>
                                    <span>Email Address</span>
                                    <strong>{email}</strong>
                                </div>
                            </div>

                            <div className="my-account-info-item">
                                <div className="my-account-info-icon">
                                    <Phone size={19} />
                                </div>

                                <div>
                                    <span>Phone Number</span>
                                    <strong>
                                        {user.phoneNumber || "Not provided"}
                                    </strong>
                                </div>
                            </div>

                            <div className="my-account-info-item">
                                <div className="my-account-info-icon">
                                    <Hash size={19} />
                                </div>

                                <div>
                                    <span>Customer ID</span>
                                    <strong>{userId || "Not available"}</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="my-account-links">
                    <h3>My Activities</h3>

                    <Link to="/my-orders" className="my-account-link-card">
                        <div className="my-account-link-icon">
                            <Package size={22} />
                        </div>

                        <div>
                            <strong>My Orders</strong>
                            <span>View and track your purchases</span>
                        </div>

                        <ArrowRight size={19} />
                    </Link>

                    <Link to="/products" className="my-account-link-card">
                        <div className="my-account-link-icon">
                            <ShoppingBag size={22} />
                        </div>

                        <div>
                            <strong>Continue Shopping</strong>
                            <span>Explore our latest collection</span>
                        </div>

                        <ArrowRight size={19} />
                    </Link>
                </section>

                <button
                    type="button"
                    className="my-account-logout-button"
                    onClick={handleLogout}
                >
                    <LogOut size={17} />
                    Logout
                </button>

            </div>
        </main>
    );
}

export default MyAccount;


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/productService";
import "./Login.css";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const email = formData.email.trim();
        const password = formData.password;

        if (!email || !password) {
            toast.error("Please enter email and password.");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("/user/login", {
                email,
                password,
            });

            console.log("Login response:", response.data);

            const user = response.data?.data;

            if (!response.data?.success || !user) {
                toast.error(
                    response.data?.message || "Login failed."
                );
                return;
            }

            // Store logged-in user details
            localStorage.setItem("user", JSON.stringify(user));
            localStorage.setItem("userId", String(user.id));
            localStorage.setItem("userEmail", user.email);

            toast.success("Login successful!");

            navigate("/");
        } catch (error) {
            console.error("Login error:", error);

            const message =
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Unable to login. Please check your credentials.";

            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-container">

                <div className="login-header">
                    <h1>Welcome Back</h1>
                    <p>Sign in to continue shopping with us.</p>
                </div>

                <form
                    className="login-form"
                    onSubmit={handleSubmit}
                >
                    <div className="login-form-group">
                        <label htmlFor="email">
                            Email Address
                        </label>

                        <input
                            id="email"
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="login-form-group">
                        <label htmlFor="password">
                            Password
                        </label>

                        <input
                            id="password"
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="login-submit-button"
                        disabled={loading}
                    >
                        {loading ? "Signing In..." : "Login"}
                    </button>
                </form>

                <div className="login-footer">
                    <p>
                        Don't have an account?{" "}
                        <Link to="/register">
                            Create Account
                        </Link>
                    </p>
                </div>

            </div>
        </div>
    );
}

export default Login;

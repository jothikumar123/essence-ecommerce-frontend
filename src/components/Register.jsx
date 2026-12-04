
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/productService";
import "./Register.css";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phoneNumber: "",
        password: "",
        confirmPassword: "",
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

        const {
            firstName,
            lastName,
            email,
            phoneNumber,
            password,
            confirmPassword,
        } = formData;

        // Frontend validation
        if (!firstName.trim()) {
            toast.error("Please enter your first name.");
            return;
        }

        if (!email.trim()) {
            toast.error("Please enter your email address.");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            toast.error("Please enter a valid email address.");
            return;
        }

        if (password.length < 6) {
            toast.error("Password must be at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            toast.error("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const requestData = {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim(),
                phoneNumber: phoneNumber.trim(),
                password: password,
            };

            console.log("Registration request:", requestData);

            // Backend endpoint:
            // POST http://localhost:8080/api/user
            const response = await api.post("/user", requestData);

            console.log("Registration response:", response.data);

            toast.success("Account created successfully!");

            // Navigate to login after successful registration
            navigate("/login");
        } catch (error) {
            console.error("Registration error:", error);

            const errorMessage =
                error.response?.data?.message ||
                error.response?.data?.error ||
                error.response?.data?.errors?.[0]?.defaultMessage ||
                "Registration failed. Please try again.";

            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">
            <div className="register-container">
                <div className="register-header">
                    <h1>Create your account</h1>
                    <p>Join us and discover something you'll love.</p>
                </div>

                <form className="register-form" onSubmit={handleSubmit}>
                    <div className="register-form-row">
                        <div className="register-form-group">
                            <label htmlFor="firstName">
                                First Name <span>*</span>
                            </label>

                            <input
                                id="firstName"
                                type="text"
                                name="firstName"
                                placeholder="Enter first name"
                                value={formData.firstName}
                                onChange={handleChange}
                                autoComplete="given-name"
                                required
                            />
                        </div>

                        <div className="register-form-group">
                            <label htmlFor="lastName">Last Name</label>

                            <input
                                id="lastName"
                                type="text"
                                name="lastName"
                                placeholder="Enter last name"
                                value={formData.lastName}
                                onChange={handleChange}
                                autoComplete="family-name"
                            />
                        </div>
                    </div>

                    <div className="register-form-group">
                        <label htmlFor="email">
                            Email Address <span>*</span>
                        </label>

                        <input
                            id="email"
                            type="email"
                            name="email"
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="register-form-group">
                        <label htmlFor="phoneNumber">Phone Number</label>

                        <input
                            id="phoneNumber"
                            type="tel"
                            name="phoneNumber"
                            placeholder="Enter phone number"
                            value={formData.phoneNumber}
                            onChange={handleChange}
                            autoComplete="tel"
                        />
                    </div>

                    <div className="register-form-group">
                        <label htmlFor="password">
                            Password <span>*</span>
                        </label>

                        <input
                            id="password"
                            type="password"
                            name="password"
                            placeholder="Minimum 6 characters"
                            value={formData.password}
                            onChange={handleChange}
                            autoComplete="new-password"
                            minLength={6}
                            required
                        />
                    </div>

                    <div className="register-form-group">
                        <label htmlFor="confirmPassword">
                            Confirm Password <span>*</span>
                        </label>

                        <input
                            id="confirmPassword"
                            type="password"
                            name="confirmPassword"
                            placeholder="Re-enter password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="register-submit-button"
                        disabled={loading}
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>
                </form>

                <div className="register-footer">
                    <p>
                        Already have an account?{" "}
                        <Link to="/login">Login</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Register;

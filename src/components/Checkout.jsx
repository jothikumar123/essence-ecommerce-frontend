
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Package, MapPin } from "lucide-react";
import { getCartItems } from "../services/cartService";
import "./Checkout.css";

function Checkout() {
    const navigate = useNavigate();
    const cartItems = getCartItems();

    const [address, setAddress] = useState({
        fullName: "",
        phone: "",
        email: "",
        addressLine: "",
        city: "",
        state: "",
        pincode: "",
    });

    const subtotal = cartItems.reduce(
        (total, item) =>
            total + Number(item.price || 0) * Number(item.quantity || 0),
        0
    );

    const shipping = subtotal > 0 ? 0 : 0;
    const total = subtotal + shipping;

    const handleChange = (event) => {
        const { name, value } = event.target;

        setAddress((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (cartItems.length === 0) {
            return;
        }

        // Save the address temporarily for the next checkout step.
        sessionStorage.setItem("checkoutAddress", JSON.stringify(address));

        navigate("/checkout/review");
    };

    if (cartItems.length === 0) {
        return (
            <section className="checkout-empty">
                <Package size={42} />

                <h2>Your cart is empty</h2>

                <p>Add some products before proceeding to checkout.</p>

                <Link to="/products" className="checkout-shop-button">
                    Continue Shopping
                </Link>
            </section>
        );
    }

    return (
        <section className="checkout-page">
            <div className="checkout-container">
                <Link to="/cart" className="checkout-back-link">
                    <ArrowLeft size={16} />
                    Back to Cart
                </Link>

                <div className="checkout-heading">
                    <span className="checkout-eyebrow">ESSENCE CHECKOUT</span>
                    <h1>Complete Your Order</h1>
                    <p>Enter your delivery details to continue.</p>
                </div>

                <form onSubmit={handleSubmit} className="checkout-layout">
                    <div className="checkout-form-section">
                        <div className="checkout-section-title">
                            <MapPin size={20} />

                            <div>
                                <h2>Delivery Address</h2>
                                <p>Where should we deliver your order?</p>
                            </div>
                        </div>

                        <div className="checkout-form-grid">
                            <div className="checkout-field">
                                <label htmlFor="fullName">Full Name</label>
                                <input
                                    id="fullName"
                                    name="fullName"
                                    type="text"
                                    value={address.fullName}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    required
                                />
                            </div>

                            <div className="checkout-field">
                                <label htmlFor="phone">Phone Number</label>
                                <input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    value={address.phone}
                                    onChange={handleChange}
                                    placeholder="Enter your phone number"
                                    pattern="[0-9]{10}"
                                    maxLength={10}
                                    required
                                />
                            </div>

                            <div className="checkout-field checkout-full-width">
                                <label htmlFor="email">Email Address</label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={address.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>

                            <div className="checkout-field checkout-full-width">
                                <label htmlFor="addressLine">Address</label>
                                <textarea
                                    id="addressLine"
                                    name="addressLine"
                                    value={address.addressLine}
                                    onChange={handleChange}
                                    placeholder="House number, street, area"
                                    rows={3}
                                    required
                                />
                            </div>

                            <div className="checkout-field">
                                <label htmlFor="city">City</label>
                                <input
                                    id="city"
                                    name="city"
                                    type="text"
                                    value={address.city}
                                    onChange={handleChange}
                                    placeholder="City"
                                    required
                                />
                            </div>

                            <div className="checkout-field">
                                <label htmlFor="state">State</label>
                                <input
                                    id="state"
                                    name="state"
                                    type="text"
                                    value={address.state}
                                    onChange={handleChange}
                                    placeholder="State"
                                    required
                                />
                            </div>

                            <div className="checkout-field checkout-full-width">
                                <label htmlFor="pincode">PIN Code</label>
                                <input
                                    id="pincode"
                                    name="pincode"
                                    type="text"
                                    value={address.pincode}
                                    onChange={handleChange}
                                    placeholder="6-digit PIN code"
                                    pattern="[0-9]{6}"
                                    maxLength={6}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <aside className="checkout-summary">
                        <h2>Order Summary</h2>

                        <div className="checkout-summary-items">
                            {cartItems.map((item) => (
                                <div className="checkout-summary-item" key={item.id}>
                                    <div className="checkout-summary-product">
                                        <span className="checkout-product-quantity">
                                            {item.quantity}
                                        </span>

                                        <div>
                                            <p>{item.name}</p>
                                            <span>Qty: {item.quantity}</span>
                                        </div>
                                    </div>

                                    <strong>
                                        ₹
                                        {(
                                            Number(item.price || 0) *
                                            Number(item.quantity || 0)
                                        ).toLocaleString("en-IN")}
                                    </strong>
                                </div>
                            ))}
                        </div>

                        <div className="checkout-summary-row">
                            <span>Subtotal</span>
                            <span>₹{subtotal.toLocaleString("en-IN")}</span>
                        </div>

                        <div className="checkout-summary-row">
                            <span>Shipping</span>
                            <span>{shipping === 0 ? "Free" : `₹${shipping}`}</span>
                        </div>

                        <div className="checkout-summary-total">
                            <span>Total</span>
                            <strong>₹{total.toLocaleString("en-IN")}</strong>
                        </div>

                        <button type="submit" className="checkout-continue-button">
                            Continue to Order Review
                        </button>

                        <p className="checkout-secure-note">
                            Your order details will be reviewed before placing the order.
                        </p>
                    </aside>
                </form>
            </div>
        </section>
    );
}

export default Checkout;

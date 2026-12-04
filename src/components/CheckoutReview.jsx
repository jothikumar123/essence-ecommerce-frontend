
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    MapPin,
    ShoppingBag,
    ShieldCheck,
    CreditCard,
} from "lucide-react";
import { toast } from "react-toastify";

import {
    getCartItems,
    clearCart,
} from "../services/cartService";

import { placeOrder } from "../services/orderService";
import api from "../services/productService";

import "./CheckoutReview.css";

const CheckoutReview = () => {
    const navigate = useNavigate();

    const [cartItems, setCartItems] = useState(() => getCartItems());
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);

    const [address] = useState(() => {
        try {
            return JSON.parse(
                sessionStorage.getItem("checkoutAddress")
            );
        } catch {
            return null;
        }
    });

    const [paymentMethod, setPaymentMethod] = useState("COD");

    // Listen for cart changes
    useEffect(() => {
        const syncCart = () => {
            setCartItems(getCartItems());
        };

        window.addEventListener("cartUpdated", syncCart);
        window.addEventListener("storage", syncCart);

        return () => {
            window.removeEventListener("cartUpdated", syncCart);
            window.removeEventListener("storage", syncCart);
        };
    }, []);

    // Calculate subtotal
    const subtotal = cartItems.reduce((total, item) => {
        return (
            total +
            Number(item.price || 0) * Number(item.quantity || 0)
        );
    }, 0);

    const totalItems = cartItems.reduce((total, item) => {
        return total + Number(item.quantity || 0);
    }, 0);

    // Format price
    const formatPrice = (price) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(Number(price || 0));
    };

    // Get product image
    const getProductImage = (item) => {
        if (item.thumbnailUrl) {
            return item.thumbnailUrl;
        }

        if (item.primaryImage?.imageUrl) {
            return item.primaryImage.imageUrl;
        }

        if (item.images?.length > 0) {
            const primaryImage = item.images.find(
                (image) => image.primary
            );

            return primaryImage?.imageUrl || item.images[0].imageUrl;
        }

        return null;
    };

    // Synchronize frontend cart with backend cart
    const synchronizeBackendCart = async (email) => {
        const cartResponse = await api.get("/cart", {
            params: { email },
        });

        const backendCart = cartResponse.data?.data;
        const backendItems = backendCart?.items || [];

        console.log("Backend cart before order:", backendCart);

        // If backend cart is empty, copy frontend cart to backend.
        if (backendItems.length === 0) {
            for (const item of cartItems) {
                if (!item.id) {
                    throw new Error(
                        `Product ID is missing for ${item.name || "a cart item"}.`
                    );
                }

                await api.post("/cart/add", null, {
                    params: {
                        email,
                        productId: item.id,
                        quantity: Number(item.quantity || 1),
                    },
                });
            }
        }
    };

    // Place order
    const handlePlaceOrder = async () => {
        if (isPlacingOrder) {
            return;
        }

        if (!cartItems.length) {
            toast.warning("Your cart is empty.");
            return;
        }

        if (!address) {
            toast.warning("Please enter your delivery address.");
            navigate("/checkout");
            return;
        }

        let email;

        try {
            const savedUser = JSON.parse(
                localStorage.getItem("user") || "{}"
            );

            email =
                localStorage.getItem("userEmail") ||
                savedUser.email;
        } catch {
            email = localStorage.getItem("userEmail");
        }

        if (!email) {
            toast.warning("Please login before placing your order.");
            navigate("/login");
            return;
        }

        setIsPlacingOrder(true);

        try {
            // Step 1: Synchronize frontend and backend carts
            await synchronizeBackendCart(email);

            // Step 2: Prepare order request
            const orderRequest = {
                paymentMethod,

                newAddress: {
                    fullName: address.fullName,
                    phone: address.phone,
                    addressLine1:
                        address.addressLine1 || address.addressLine,
                    addressLine2: address.addressLine2 || "",
                    city: address.city,
                    state: address.state,
                    postalCode:
                        address.postalCode || address.pincode,
                    country: address.country || "India",
                    type: address.type || "HOME",
                    defaultAddress: true,
                },
            };

            console.log("Placing order for:", email);
            console.log("Order request:", orderRequest);

            // Step 3: Place order through backend
            const response = await placeOrder(email, orderRequest);

            console.log("Order API response:", response);

            if (!response?.success || !response?.data) {
                throw new Error(
                    response?.message || "Unable to place your order."
                );
            }

            const order = response.data;

            // Step 4: Clear frontend cart after successful order
            clearCart();
            setCartItems([]);

            // Remove checkout address
            sessionStorage.removeItem("checkoutAddress");

            // Save latest order
            sessionStorage.setItem(
                "latestOrder",
                JSON.stringify(order)
            );

            toast.success("Your order has been placed successfully!");

            // Step 5: Navigate to order confirmation
            navigate("/order-success", {
                replace: true,
                state: {
                    order,
                    address: order.shippingAddress,
                    paymentMethod: order.paymentMethod,
                    total: order.totalAmount,
                },
            });

        } catch (error) {
            console.error("Order placement failed:", error);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Failed to place your order. Please try again."
            );

        } finally {
            setIsPlacingOrder(false);
        }
    };

    // Empty cart
    if (cartItems.length === 0) {
        return (
            <div className="review-empty">
                <ShoppingBag size={50} strokeWidth={1.3} />

                <h2>Your cart is empty</h2>

                <p>
                    Add products before reviewing your order.
                </p>

                <Link
                    to="/products"
                    className="review-shop-button"
                >
                    Continue Shopping
                </Link>
            </div>
        );
    }

    // Missing address
    if (!address) {
        return (
            <div className="review-empty">
                <MapPin size={50} strokeWidth={1.3} />

                <h2>Delivery address not found</h2>

                <p>
                    Please enter your delivery address first.
                </p>

                <button
                    type="button"
                    className="review-shop-button"
                    onClick={() => navigate("/checkout")}
                >
                    Enter Address
                </button>
            </div>
        );
    }

    return (
        <div className="review-page">
            <div className="review-container">

                {/* Back Navigation */}
                <Link
                    to="/checkout"
                    className="review-back-link"
                >
                    <ArrowLeft size={16} />
                    Back to Checkout
                </Link>

                {/* Page Heading */}
                <div className="review-heading">
                    <span className="review-eyebrow">
                        FINAL STEP
                    </span>

                    <h1>Review Your Order</h1>

                    <p>
                        Check your delivery details and order items
                        before placing your order.
                    </p>
                </div>

                <div className="review-layout">

                    {/* Left Column */}
                    <div className="review-main-content">

                        {/* Delivery Address */}
                        <section className="review-section">

                            <div className="review-section-heading">
                                <MapPin size={22} />

                                <div>
                                    <h2>Delivery Address</h2>

                                    <p>
                                        Your order will be delivered here.
                                    </p>
                                </div>
                            </div>

                            <div className="review-address">
                                <strong>{address.fullName}</strong>

                                <p>
                                    {address.addressLine1 || address.addressLine}
                                </p>

                                {address.addressLine2 && (
                                    <p>{address.addressLine2}</p>
                                )}

                                <p>
                                    {address.city}, {address.state} -{" "}
                                    {address.postalCode || address.pincode}
                                </p>

                                <p>Phone: {address.phone}</p>

                                {address.email && (
                                    <p>Email: {address.email}</p>
                                )}
                            </div>

                            <Link
                                to="/checkout"
                                className="review-edit-link"
                            >
                                Edit Address
                            </Link>

                        </section>

                        {/* Order Items */}
                        <section className="review-section">

                            <div className="review-section-heading">
                                <ShoppingBag size={22} />

                                <div>
                                    <h2>Order Items</h2>

                                    <p>
                                        {totalItems} item
                                        {totalItems !== 1 ? "s" : ""} in your order
                                    </p>
                                </div>
                            </div>

                            <div className="review-products">

                                {cartItems.map((item) => {
                                    const image = getProductImage(item);
                                    const quantity = Number(item.quantity || 1);
                                    const price = Number(item.price || 0);
                                    const itemTotal = price * quantity;

                                    return (
                                        <div
                                            className="review-product"
                                            key={item.id}
                                        >

                                            {/* Product Image */}
                                            <div className="review-product-image">
                                                {image ? (
                                                    <img
                                                        src={image}
                                                        alt={item.name}
                                                    />
                                                ) : (
                                                    <ShoppingBag size={25} />
                                                )}
                                            </div>

                                            {/* Product Details */}
                                            <div className="review-product-info">
                                                <h3>{item.name}</h3>

                                                {item.brandName && (
                                                    <span className="review-product-brand">
                                                        {item.brandName}
                                                    </span>
                                                )}

                                                <p>
                                                    Quantity: {quantity}
                                                </p>

                                                <span>
                                                    {formatPrice(price)} each
                                                </span>
                                            </div>

                                            {/* Product Total */}
                                            <strong className="review-product-total">
                                                {formatPrice(itemTotal)}
                                            </strong>

                                        </div>
                                    );
                                })}

                            </div>

                        </section>

                        {/* Payment Method */}
                        <section className="review-section">

                            <div className="review-section-heading">
                                <CreditCard size={22} />

                                <div>
                                    <h2>Payment Method</h2>

                                    <p>
                                        Select how you would like to pay.
                                    </p>
                                </div>
                            </div>

                            <div className="review-payment-options">

                                {/* Cash on Delivery */}
                                <label className="review-payment-option">
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="COD"
                                        checked={paymentMethod === "COD"}
                                        onChange={(event) =>
                                            setPaymentMethod(event.target.value)
                                        }
                                    />

                                    <div>
                                        <strong>Cash on Delivery</strong>

                                        <p>
                                            Pay when your order arrives.
                                        </p>
                                    </div>
                                </label>

                                {/* UPI */}
                                <label className="review-payment-option">
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="UPI"
                                        checked={paymentMethod === "UPI"}
                                        onChange={(event) =>
                                            setPaymentMethod(event.target.value)
                                        }
                                    />

                                    <div>
                                        <strong>UPI</strong>

                                        <p>
                                            Pay using your UPI application.
                                        </p>
                                    </div>
                                </label>

                                {/* Card */}
                                <label className="review-payment-option">
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="CARD"
                                        checked={paymentMethod === "CARD"}
                                        onChange={(event) =>
                                            setPaymentMethod(event.target.value)
                                        }
                                    />

                                    <div>
                                        <strong>Credit / Debit Card</strong>

                                        <p>
                                            Online card payment integration
                                            will be added later.
                                        </p>
                                    </div>
                                </label>

                            </div>

                        </section>

                    </div>

                    {/* Right Column - Summary */}
                    <aside className="review-summary">

                        <h2>Payment Summary</h2>

                        <div className="review-summary-row">
                            <span>Subtotal</span>

                            <strong>
                                {formatPrice(subtotal)}
                            </strong>
                        </div>

                        <div className="review-summary-row">
                            <span>Shipping</span>

                            <strong className="review-free-shipping">
                                Free
                            </strong>
                        </div>

                        <div className="review-summary-row">
                            <span>Payment</span>

                            <strong>
                                {paymentMethod === "COD"
                                    ? "Cash on Delivery"
                                    : paymentMethod === "UPI"
                                        ? "UPI"
                                        : "Card"}
                            </strong>
                        </div>

                        <div className="review-summary-total">
                            <span>Total Amount</span>

                            <strong>
                                {formatPrice(subtotal)}
                            </strong>
                        </div>

                        <button
                            type="button"
                            className="review-place-order-button"
                            onClick={handlePlaceOrder}
                            disabled={isPlacingOrder}
                        >
                            {isPlacingOrder
                                ? "Placing Order..."
                                : "Place Order"}
                        </button>

                        <div className="review-secure-note">
                            <ShieldCheck size={16} />

                            <span>
                                Your order details are ready
                                for confirmation.
                            </span>
                        </div>

                    </aside>

                </div>
            </div>
        </div>
    );
};

export default CheckoutReview;

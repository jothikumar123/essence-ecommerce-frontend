
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./OrderSuccess.css";

const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2,
    });

// Convert backend shipping address string into displayable fields.
const getAddressDetails = (shippingAddress) => {
    if (!shippingAddress) return null;

    // Support object response if backend changes later.
    if (typeof shippingAddress === "object") {
        return shippingAddress;
    }

    // Current backend response is a comma-separated string.
    if (typeof shippingAddress === "string") {
        const parts = shippingAddress
            .split(" , ")
            .map((part) => part.trim())
            .map((part) => part === "null" ? "" : part);

        return {
            fullName: parts[0] || "",
            addressLine1: parts[1] || "",
            addressLine2: parts[2] || "",
            city: parts[3] || "",
            state: parts[4] || "",
            postalCode: parts[5] || "",
            phone: parts[6] || "",
        };
    }

    return null;
};

const OrderSuccess = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const order = location.state?.order;

    const orderItems = order?.items || order?.orderItems || [];

    const orderId =
        order?.id ||
        order?.orderId ||
        order?.orderNumber ||
        null;

    const orderDate = order?.createdAt
        ? new Date(order.createdAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        })
        : new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });

    const rawAddress =
        order?.shippingAddress ||
        order?.address ||
        location.state?.address ||
        null;

    const address = getAddressDetails(rawAddress);

    const paymentMethod =
        order?.paymentMethod ||
        location.state?.paymentMethod ||
        "Not provided";

    const totalAmount =
        order?.totalAmount ??
        order?.total ??
        location.state?.total ??
        0;

    return (
        <main className="essence-order-success-page">
            <div className="essence-order-success-container">

                <div className="essence-success-icon">
                    <span>✓</span>
                </div>

                <p className="essence-success-eyebrow">
                    ESSENCE · ORDER CONFIRMATION
                </p>

                <h1>Thank You for Your Order</h1>

                <p className="essence-success-message">
                    Your order has been placed successfully.
                    We appreciate you choosing ESSENCE.
                </p>

                <section className="essence-success-card">
                    <div className="essence-success-card-heading">
                        <h2>Order Details</h2>

                        <span className="essence-order-status">
                            Confirmed
                        </span>
                    </div>

                    <div className="essence-order-detail-row">
                        <span>Order ID</span>
                        <strong>
                            {orderId ? `#${orderId}` : "Awaiting order reference"}
                        </strong>
                    </div>

                    <div className="essence-order-detail-row">
                        <span>Order Date</span>
                        <strong>{orderDate}</strong>
                    </div>

                    <div className="essence-order-detail-row">
                        <span>Payment Method</span>
                        <strong>{paymentMethod}</strong>
                    </div>

                    <div className="essence-order-detail-row essence-order-total">
                        <span>Total Amount</span>
                        <strong>₹{formatPrice(totalAmount)}</strong>
                    </div>
                </section>

                {address && (
                    <section className="essence-success-card">
                        <h2>Delivery Address</h2>

                        <div className="essence-success-address">
                            {address.fullName && (
                                <strong>{address.fullName}</strong>
                            )}

                            {address.addressLine1 && (
                                <p>{address.addressLine1}</p>
                            )}

                            {address.addressLine2 && (
                                <p>{address.addressLine2}</p>
                            )}

                            <p>
                                {[
                                    address.city,
                                    address.state,
                                    address.postalCode
                                ].filter(Boolean).join(", ")}
                            </p>

                            {address.country && (
                                <p>{address.country}</p>
                            )}

                            {address.phone && (
                                <p>Phone: {address.phone}</p>
                            )}
                        </div>
                    </section>
                )}

                {orderItems.length > 0 && (
                    <section className="essence-success-card">
                        <h2>Items Ordered</h2>

                        <div className="essence-success-items">
                            {orderItems.map((item, index) => {
                                const productName =
                                    item.productName ||
                                    item.name ||
                                    item.product?.name ||
                                    "Product";

                                const quantity = Number(item.quantity || 1);

                                const itemTotal =
                                    item.totalPrice ??
                                    item.subtotal ??
                                    Number(item.unitPrice || item.price || 0) * quantity;

                                return (
                                    <div
                                        className="essence-success-item"
                                        key={item.id || item.productId || index}
                                    >
                                        <div>
                                            <strong>{productName}</strong>
                                            <p>Quantity: {quantity}</p>
                                        </div>

                                        <span>
                                            ₹{formatPrice(itemTotal)}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                <div className="essence-success-actions">
                    <button
                        type="button"
                        className="essence-success-primary"
                        onClick={() => navigate("/products")}
                    >
                        Continue Shopping
                    </button>

                    <button
                        type="button"
                        className="essence-success-secondary"
                        onClick={() => navigate("/")}
                    >
                        Back to Home
                    </button>
                </div>

                <p className="essence-success-footer">
                    Made with care. Thank you for shopping with ESSENCE.
                </p>

            </div>
        </main>
    );
};

export default OrderSuccess;


import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Package,
    MapPin,
    CalendarDays,
    CreditCard,
    Truck,
    RefreshCw,
    XCircle,
} from "lucide-react";
import { toast } from "react-toastify";

import { getOrderById, cancelOrder } from "../services/orderService";
import "./OrderDetails.css";

const OrderDetails = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(false);

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const email = localStorage.getItem("userEmail") || user.email;

    const fetchOrder = useCallback(async () => {
        if (!email) {
            toast.error("Please login to view your order");
            navigate("/login");
            return;
        }

        try {
            setLoading(true);

            const response = await getOrderById(orderId, email);

            if (!response?.success || !response?.data) {
                throw new Error(
                    response?.message || "Unable to load order"
                );
            }

            setOrder(response.data);
        } catch (error) {
            console.error("Order details error:", error);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to load order details"
            );
        } finally {
            setLoading(false);
        }
    }, [orderId, email, navigate]);

    useEffect(() => {
        fetchOrder();
    }, [fetchOrder]);

    const handleCancelOrder = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this order?"
        );

        if (!confirmed) return;

        try {
            setCancelling(true);

            const response = await cancelOrder(
                order.id,
                email,
                "Cancelled by customer"
            );

            if (response?.success === false) {
                throw new Error(
                    response.message || "Unable to cancel order"
                );
            }

            toast.success("Order cancelled successfully");
            await fetchOrder();
        } catch (error) {
            console.error("Cancel order error:", error);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to cancel order"
            );
        } finally {
            setCancelling(false);
        }
    };

    const formatPrice = (price) =>
        `₹${Number(price || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    const formatDate = (date) => {
        if (!date) return "N/A";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "N/A";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    };

    if (loading) {
        return (
            <div className="order-details-loading">
                <RefreshCw className="spin" size={25} />
                <p>Loading order details...</p>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="order-details-empty">
                <Package size={45} />
                <h2>Order not found</h2>
                <p>We couldn't find the requested order.</p>

                <button onClick={() => navigate("/my-orders")}>
                    Back to My Orders
                </button>
            </div>
        );
    }

    const address = order.shippingAddress;
    const items = order.items || [];

    const status = String(
        order.status || order.orderStatus || "PENDING"
    ).toUpperCase();

    const canCancel = ![
        "DELIVERED",
        "CANCELLED",
        "RETURNED",
        "REFUNDED",
    ].includes(status);

    return (
        <div className="order-details-page">
            <div className="order-details-container">

                <button
                    className="order-back-button"
                    onClick={() => navigate("/my-orders")}
                >
                    <ArrowLeft size={17} />
                    Back to My Orders
                </button>

                <div className="order-details-heading">
                    <div>
                        <span className="order-eyebrow">
                            YOUR ACCOUNT
                        </span>

                        <h1>Order Details</h1>

                        <p>
                            Review your purchase and delivery information.
                        </p>
                    </div>

                    <button
                        className="order-refresh-button"
                        onClick={fetchOrder}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                <section className="order-detail-card">

                    {/* Order Header */}
                    <div className="order-detail-header">
                        <div>
                            <span>ORDER ID</span>
                            <strong>#{order.id}</strong>
                        </div>

                        <div>
                            <span>ORDER DATE</span>
                            <strong>
                                <CalendarDays size={15} />
                                {formatDate(
                                    order.orderDate || order.createdAt
                                )}
                            </strong>
                        </div>

                        <div>
                            <span>PAYMENT</span>
                            <strong>
                                {order.paymentMethod || "N/A"}
                            </strong>
                        </div>

                        <span
                            className={`order-detail-status ${status.toLowerCase()}`}
                        >
                            {status.replaceAll("_", " ")}
                        </span>
                    </div>

                    {/* Ordered Products */}
                    <div className="order-detail-section">
                        <h3>
                            <Package size={19} />
                            Ordered Products
                        </h3>

                        {items.length === 0 ? (
                            <p>No products found in this order.</p>
                        ) : (
                            items.map((item, index) => {
                                const productName =
                                    item.productName ||
                                    item.product?.name ||
                                    item.name ||
                                    "Product";

                                const quantity = item.quantity || 1;

                                const price =
                                    item.price ??
                                    item.unitPrice ??
                                    item.product?.price ??
                                    0;

                                const subtotal =
                                    item.subtotal ??
                                    item.totalPrice ??
                                    Number(price) * Number(quantity);

                                return (
                                    <div
                                        className="order-detail-product"
                                        key={item.id || index}
                                    >
                                        <div className="order-product-icon">
                                            <Package size={27} />
                                        </div>

                                        <div className="order-product-info">
                                            <strong>{productName}</strong>

                                            <span>
                                                Quantity: {quantity}
                                            </span>

                                            <span>
                                                {formatPrice(price)} each
                                            </span>
                                        </div>

                                        <strong className="order-product-price">
                                            {formatPrice(subtotal)}
                                        </strong>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Shipping Address */}
                    <div className="order-detail-section">
                        <h3>
                            <MapPin size={19} />
                            Shipping Address
                        </h3>

                        {address && typeof address === "object" ? (
                            <div className="order-shipping-address">
                                <strong>
                                    {address.fullName || "Customer"}
                                </strong>

                                <p>{address.phone}</p>
                                <p>{address.addressLine1}</p>

                                {address.addressLine2 && (
                                    <p>{address.addressLine2}</p>
                                )}

                                <p>
                                    {[
                                        address.city,
                                        address.state,
                                        address.postalCode,
                                    ]
                                        .filter(Boolean)
                                        .join(", ")}
                                </p>

                                <p>{address.country}</p>
                            </div>
                        ) : (
                            <p className="order-shipping-address">
                                {address || "Shipping address unavailable"}
                            </p>
                        )}
                    </div>

                    {/* Payment Summary */}
                    <div className="order-detail-section">
                        <h3>
                            <CreditCard size={19} />
                            Payment Summary
                        </h3>

                        <div className="order-payment-row">
                            <span>Payment Method</span>
                            <strong>
                                {order.paymentMethod || "N/A"}
                            </strong>
                        </div>

                        <div className="order-payment-row order-payment-total">
                            <span>Total Amount</span>
                            <strong>
                                {formatPrice(order.totalAmount)}
                            </strong>
                        </div>
                    </div>

                    {/* Tracking Information */}
                    <div className="order-detail-section order-tracking-section">
                        <h3>
                            <Truck size={19} />
                            Tracking Information
                        </h3>

                        <p>
                            Tracking Number:{" "}
                            <strong>
                                {order.trackingNumber || "Not available yet"}
                            </strong>
                        </p>

                        <Link
                            to={`/order-tracking/${order.id}`}
                            className="order-track-details-button"
                        >
                            <Truck size={16} />
                            Track This Order
                        </Link>
                    </div>

                    {/* Cancel Order */}
                    {canCancel && (
                        <div className="order-detail-actions">
                            <button
                                className="order-cancel-button"
                                onClick={handleCancelOrder}
                                disabled={cancelling}
                            >
                                <XCircle size={17} />

                                {cancelling
                                    ? "Cancelling..."
                                    : "Cancel Order"}
                            </button>
                        </div>
                    )}

                </section>
            </div>
        </div>
    );
};

export default OrderDetails;

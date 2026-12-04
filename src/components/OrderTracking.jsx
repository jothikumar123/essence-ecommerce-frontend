
import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Package,
    CheckCircle2,
    Clock,
    Truck,
    MapPin,
    RefreshCw,
    XCircle,
} from "lucide-react";
import { toast } from "react-toastify";

import { getOrderById } from "../services/orderService";
import "./OrderTracking.css";

const TRACKING_STAGES = [
    {
        status: "PENDING",
        label: "Order Placed",
        description: "Your order has been received.",
    },
    {
        status: "CONFIRMED",
        label: "Order Confirmed",
        description: "Your order has been confirmed.",
    },
    {
        status: "PROCESSING",
        label: "Processing",
        description: "Your order is being prepared.",
    },
    {
        status: "SHIPPED",
        label: "Shipped",
        description: "Your order has been shipped.",
    },
    {
        status: "OUT_FOR_DELIVERY",
        label: "Out for Delivery",
        description: "Your order is on its way to you.",
    },
    {
        status: "DELIVERED",
        label: "Delivered",
        description: "Your order has been delivered.",
    },
];

function OrderTracking() {
    const { orderId } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const email = localStorage.getItem("userEmail") || user.email;

    const fetchOrder = useCallback(async () => {
        if (!email) {
            toast.error("Please login to track your order");
            navigate("/login");
            return;
        }

        try {
            setLoading(true);

            const response = await getOrderById(orderId, email);

            if (!response?.success || !response?.data) {
                throw new Error(
                    response?.message || "Unable to load tracking details"
                );
            }

            setOrder(response.data);
        } catch (error) {
            console.error("Order tracking error:", error);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to load tracking details"
            );
        } finally {
            setLoading(false);
        }
    }, [orderId, email, navigate]);

    useEffect(() => {
        fetchOrder();
    }, [fetchOrder]);

    const formatDate = (date) => {
        if (!date) return "N/A";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "N/A";

        return parsedDate.toLocaleString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatPrice = (price) =>
        Number(price || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        });

    if (loading) {
        return (
            <div className="tracking-loading">
                <RefreshCw className="tracking-spin" size={25} />
                <p>Loading tracking information...</p>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="tracking-empty">
                <Package size={45} />
                <h2>Order not found</h2>
                <Link to="/my-orders">Back to My Orders</Link>
            </div>
        );
    }

    const status = String(order.status || "PENDING").toUpperCase();

    const isCancelled = status === "CANCELLED";
    const isReturned = status === "RETURNED";
    const isRefunded = status === "REFUNDED";
    const isExceptional = isCancelled || isReturned || isRefunded;

    const currentStageIndex = TRACKING_STAGES.findIndex(
        (stage) => stage.status === status
    );

    const items = order.items || [];
    const address = order.shippingAddress;

    return (
        <div className="order-tracking-page">
            <div className="order-tracking-container">

                <button
                    className="tracking-back-button"
                    onClick={() =>
                        navigate(`/order-details/${order.id}`)
                    }
                >
                    <ArrowLeft size={17} />
                    Back to Order Details
                </button>

                <div className="tracking-heading">
                    <span className="tracking-eyebrow">
                        YOUR ACCOUNT
                    </span>

                    <h1>Track Your Order</h1>

                    <p>
                        Follow your order's progress with ESSENCE.
                    </p>
                </div>

                {/* Order Summary */}
                <section className="tracking-summary-card">
                    <div>
                        <span>ORDER ID</span>
                        <strong>#{order.id}</strong>
                    </div>

                    <div>
                        <span>ORDER DATE</span>
                        <strong>
                            {formatDate(order.createdAt)}
                        </strong>
                    </div>

                    <div>
                        <span>ORDER STATUS</span>
                        <strong
                            className={`tracking-status ${status.toLowerCase()}`}
                        >
                            {status.replaceAll("_", " ")}
                        </strong>
                    </div>
                </section>

                {/* Delivery Progress */}
                <section className="tracking-main-card">
                    <div className="tracking-card-heading">
                        <div>
                            <Package size={21} />
                            <h2>Delivery Progress</h2>
                        </div>

                        <button
                            className="tracking-refresh-button"
                            onClick={fetchOrder}
                        >
                            <RefreshCw size={15} />
                            Refresh
                        </button>
                    </div>

                    {isExceptional ? (
                        <div className="tracking-exception">
                            <XCircle size={38} />

                            <h3>
                                {isCancelled
                                    ? "This order has been cancelled"
                                    : isReturned
                                        ? "This order has been returned"
                                        : "This order has been refunded"}
                            </h3>

                            <p>
                                Current status: {status.replaceAll("_", " ")}
                            </p>
                        </div>
                    ) : (
                        <div className="tracking-timeline">
                            {TRACKING_STAGES.map((stage, index) => {
                                const completed =
                                    currentStageIndex >= index;

                                const current =
                                    currentStageIndex === index;

                                return (
                                    <div
                                        className={`tracking-step ${completed ? "completed" : ""
                                            } ${current ? "current" : ""}`}
                                        key={stage.status}
                                    >
                                        <div className="tracking-step-indicator">
                                            {completed ? (
                                                <CheckCircle2 size={24} />
                                            ) : (
                                                <Clock size={23} />
                                            )}
                                        </div>

                                        <div className="tracking-step-content">
                                            <h3>{stage.label}</h3>
                                            <p>{stage.description}</p>

                                            {current && (
                                                <span className="tracking-current-label">
                                                    CURRENT STATUS
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Shipment Information */}
                <section className="tracking-information-card">
                    <h2>
                        <Truck size={20} />
                        Shipment Information
                    </h2>

                    <div className="tracking-info-row">
                        <span>Tracking Number</span>
                        <strong>
                            {order.trackingNumber || "Not available"}
                        </strong>
                    </div>

                    <div className="tracking-info-row">
                        <span>Payment Method</span>
                        <strong>
                            {order.paymentMethod || "N/A"}
                        </strong>
                    </div>

                    <div className="tracking-info-row">
                        <span>Total Amount</span>
                        <strong>
                            {formatPrice(order.totalAmount)}
                        </strong>
                    </div>

                    <div className="tracking-info-row">
                        <span>Products</span>
                        <strong>{items.length} item(s)</strong>
                    </div>
                </section>

                {/* Shipping Address */}
                <section className="tracking-information-card">
                    <h2>
                        <MapPin size={20} />
                        Delivery Address
                    </h2>

                    {address && typeof address === "object" ? (
                        <div className="tracking-address">
                            <strong>{address.fullName || "Customer"}</strong>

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
                        <p className="tracking-address">
                            {address || "Address not available"}
                        </p>
                    )}
                </section>

                <div className="tracking-footer">
                    <Link to="/my-orders">
                        View All Orders
                    </Link>
                </div>

            </div>
        </div>
    );
}

export default OrderTracking;

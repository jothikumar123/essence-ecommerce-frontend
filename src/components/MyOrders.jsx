
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Package,
    RefreshCw,
    ShoppingBag,
    CalendarDays,
    MapPin,
    XCircle,
    ChevronLeft,
    ChevronRight,
    Truck,
    Eye,
} from "lucide-react";
import { toast } from "react-toastify";

import { getMyOrders, cancelOrder } from "../services/orderService";
import "./MyOrders.css";

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState(null);
    const [error, setError] = useState("");
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const email = localStorage.getItem("userEmail") || user.email;

    const formatPrice = (price) =>
        Number(price || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        });

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    };

    const getStatusClass = (status) => {
        switch (String(status || "").toUpperCase()) {
            case "CONFIRMED":
                return "my-order-status confirmed";
            case "PROCESSING":
                return "my-order-status processing";
            case "SHIPPED":
                return "my-order-status shipped";
            case "OUT_FOR_DELIVERY":
                return "my-order-status shipped";
            case "DELIVERED":
                return "my-order-status delivered";
            case "CANCELLED":
                return "my-order-status cancelled";
            default:
                return "my-order-status";
        }
    };

    const fetchOrders = useCallback(async () => {
        if (!email) {
            setError("Please login to view your orders.");
            setOrders([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await getMyOrders(email, page, 10);
            const pageData = response?.data;

            setOrders(
                Array.isArray(pageData?.content)
                    ? pageData.content
                    : Array.isArray(pageData)
                        ? pageData
                        : []
            );

            setTotalPages(pageData?.totalPages || 0);
        } catch (err) {
            console.error("Failed to fetch orders:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load your orders. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, [email, page]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const handleCancelOrder = async (orderId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this order?"
        );

        if (!confirmed) return;

        try {
            setCancellingId(orderId);

            const response = await cancelOrder(
                orderId,
                email,
                "Cancelled by customer"
            );

            if (response?.success === false) {
                throw new Error(response.message || "Unable to cancel order.");
            }

            toast.success("Order cancelled successfully.");
            await fetchOrders();
        } catch (err) {
            console.error("Order cancellation failed:", err);
            toast.error(
                err.response?.data?.message ||
                err.message ||
                "Unable to cancel order."
            );
        } finally {
            setCancellingId(null);
        }
    };

    const canCancel = (status) =>
        !["DELIVERED", "CANCELLED", "RETURNED", "REFUNDED"].includes(
            String(status || "").toUpperCase()
        );

    if (loading) {
        return (
            <main className="my-orders-page">
                <div className="my-orders-container my-orders-message">
                    <RefreshCw className="my-orders-loader" size={30} />
                    <h2>Loading your orders...</h2>
                    <p>Please wait while we fetch your order history.</p>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="my-orders-page">
                <div className="my-orders-container my-orders-message">
                    <Package size={45} />
                    <h2>Unable to load orders</h2>
                    <p>{error}</p>
                    <button
                        type="button"
                        className="my-orders-primary-button"
                        onClick={fetchOrders}
                    >
                        Try Again
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="my-orders-page">
            <div className="my-orders-container">
                <div className="my-orders-heading">
                    <div>
                        <span className="my-orders-eyebrow">YOUR ACCOUNT</span>
                        <h1>My Orders</h1>
                        <p>Track your purchases and manage your orders.</p>
                    </div>

                    <button
                        type="button"
                        className="my-orders-refresh-button"
                        onClick={fetchOrders}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {orders.length === 0 ? (
                    <section className="my-orders-empty">
                        <div className="my-orders-empty-icon">
                            <ShoppingBag size={38} />
                        </div>

                        <h2>No orders yet</h2>
                        <p>
                            You haven't placed any orders yet.
                            Explore our collection and find something you love.
                        </p>

                        <Link
                            to="/products"
                            className="my-orders-primary-button"
                        >
                            Start Shopping
                        </Link>
                    </section>
                ) : (
                    <>
                        <div className="my-orders-count">
                            <Package size={18} />
                            <span>
                                {orders.length} order
                                {orders.length !== 1 ? "s" : ""} on this page
                            </span>
                        </div>

                        <div className="my-orders-list">
                            {orders.map((order) => {
                                const items = order.items || [];
                                const status = String(
                                    order.status || "UNKNOWN"
                                ).toUpperCase();

                                return (
                                    <article className="my-order-card" key={order.id}>
                                        <div className="my-order-header">
                                            <div className="my-order-meta">
                                                <div>
                                                    <span>ORDER ID</span>
                                                    <strong>#{order.id}</strong>
                                                </div>

                                                <div>
                                                    <span>ORDER DATE</span>
                                                    <strong>
                                                        <CalendarDays size={14} />
                                                        {formatDate(order.createdAt)}
                                                    </strong>
                                                </div>

                                                <div>
                                                    <span>PAYMENT</span>
                                                    <strong>
                                                        {order.paymentMethod || "N/A"}
                                                    </strong>
                                                </div>
                                            </div>

                                            <span className={getStatusClass(status)}>
                                                {status.replaceAll("_", " ")}
                                            </span>
                                        </div>

                                        <div className="my-order-products">
                                            {items.map((item, index) => (
                                                <div
                                                    className="my-order-product"
                                                    key={item.productId || index}
                                                >
                                                    <div className="my-order-product-image">
                                                        {item.thumbnailUrl ? (
                                                            <img
                                                                src={item.thumbnailUrl}
                                                                alt={item.productName || "Product"}
                                                            />
                                                        ) : (
                                                            <Package size={25} />
                                                        )}
                                                    </div>

                                                    <div className="my-order-product-info">
                                                        <strong>
                                                            {item.productName || "Product"}
                                                        </strong>
                                                        <span>
                                                            Quantity: {item.quantity}
                                                        </span>
                                                        <span>
                                                            {formatPrice(item.unitPrice)} each
                                                        </span>
                                                    </div>

                                                    <strong className="my-order-item-total">
                                                        {formatPrice(item.totalPrice)}
                                                    </strong>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="my-order-footer">
                                            <div className="my-order-total">
                                                <span>Total Amount</span>
                                                <strong>
                                                    {formatPrice(order.totalAmount)}
                                                </strong>
                                            </div>

                                            <div className="my-order-actions">
                                                <Link
                                                    to={`/order-details/${order.id}`}
                                                    className="my-orders-refresh-button"
                                                >
                                                    <Eye size={15} />
                                                    Details
                                                </Link>

                                                {canCancel(status) && (
                                                    <button
                                                        type="button"
                                                        className="my-order-cancel-button"
                                                        disabled={cancellingId === order.id}
                                                        onClick={() =>
                                                            handleCancelOrder(order.id)
                                                        }
                                                    >
                                                        <XCircle size={16} />
                                                        {cancellingId === order.id
                                                            ? "Cancelling..."
                                                            : "Cancel Order"}
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <div className="my-order-tracking">
                                            <div>
                                                <MapPin size={15} />
                                                Tracking Number:{" "}
                                                <strong>
                                                    {order.trackingNumber || "Not available yet"}
                                                </strong>
                                            </div>

                                            <Link
                                                to={`/order-tracking/${order.id}`}
                                                className="my-order-track-link"
                                            >
                                                <Truck size={16} />
                                                Track Order
                                            </Link>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        {totalPages > 1 && (
                            <div className="my-orders-pagination">
                                <button
                                    type="button"
                                    disabled={page === 0}
                                    onClick={() => setPage((current) => current - 1)}
                                >
                                    <ChevronLeft size={17} />
                                    Previous
                                </button>

                                <span>
                                    Page {page + 1} of {totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={page + 1 >= totalPages}
                                    onClick={() => setPage((current) => current + 1)}
                                >
                                    Next
                                    <ChevronRight size={17} />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </main>
    );
};

export default MyOrders;

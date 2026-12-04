
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Package,
    ArrowRight,
    ShoppingBag,
    CalendarDays,
} from "lucide-react";

import { getMyOrders } from "../services/orderService";
import "./RecentOrders.css";

function RecentOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const email = localStorage.getItem("userEmail") || user.email;
    const isLoggedIn = Boolean(email);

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
            month: "short",
            year: "numeric",
        });
    };

    const fetchRecentOrders = useCallback(async () => {
        if (!email) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            const response = await getMyOrders(email, 0, 3);
            const pageData = response?.data;

            const recentOrders = Array.isArray(pageData?.content)
                ? pageData.content
                : Array.isArray(pageData)
                    ? pageData.slice(0, 3)
                    : [];

            setOrders(recentOrders);
        } catch (error) {
            console.error("Failed to load recent orders:", error);
            setOrders([]);
        } finally {
            setLoading(false);
        }
    }, [email]);

    useEffect(() => {
        fetchRecentOrders();
    }, [fetchRecentOrders]);

    if (!isLoggedIn || loading || orders.length === 0) {
        return null;
    }

    return (
        <section className="recent-orders-section">
            <div className="recent-orders-container">

                <div className="recent-orders-heading">
                    <div>
                        <span className="recent-orders-eyebrow">
                            YOUR ACCOUNT
                        </span>

                        <h2>Recent Orders</h2>

                        <p>
                            Your latest purchases, all in one place.
                        </p>
                    </div>

                    <Link
                        to="/my-orders"
                        className="recent-orders-view-all"
                    >
                        View All Orders
                        <ArrowRight size={17} />
                    </Link>
                </div>

                <div className="recent-orders-list">
                    {orders.map((order) => {
                        const items = order.items || [];
                        const status = String(
                            order.status || "UNKNOWN"
                        ).toUpperCase();

                        return (
                            <article
                                className="recent-order-card"
                                key={order.id}
                            >
                                <div className="recent-order-top">
                                    <div className="recent-order-id">
                                        <span>ORDER ID</span>
                                        <strong>#{order.id}</strong>
                                    </div>

                                    <span
                                        className={`recent-order-status ${status.toLowerCase()}`}
                                    >
                                        {status}
                                    </span>
                                </div>

                                <div className="recent-order-products">
                                    {items.slice(0, 2).map((item, index) => (
                                        <div
                                            className="recent-order-product"
                                            key={item.productId || index}
                                        >
                                            <div className="recent-order-image">
                                                {item.thumbnailUrl ? (
                                                    <img
                                                        src={item.thumbnailUrl}
                                                        alt={item.productName || "Product"}
                                                    />
                                                ) : (
                                                    <Package size={24} />
                                                )}
                                            </div>

                                            <div className="recent-order-product-info">
                                                <strong>
                                                    {item.productName || "Product"}
                                                </strong>

                                                <span>
                                                    Qty: {item.quantity || 1}
                                                </span>
                                            </div>
                                        </div>
                                    ))}

                                    {items.length > 2 && (
                                        <span className="recent-order-more">
                                            +{items.length - 2} more items
                                        </span>
                                    )}
                                </div>

                                <div className="recent-order-bottom">
                                    <div className="recent-order-date">
                                        <CalendarDays size={15} />
                                        {formatDate(order.createdAt)}
                                    </div>

                                    <div className="recent-order-total">
                                        <span>Total</span>
                                        <strong>
                                            {formatPrice(order.totalAmount)}
                                        </strong>
                                    </div>
                                </div>

                                <Link
                                    to={`/order-details/${order.id}`}
                                    className="recent-order-details-link"
                                >
                                    View Details
                                    <ArrowRight size={15} />
                                </Link>
                            </article>
                        );
                    })}
                </div>

                <div className="recent-orders-footer">
                    <ShoppingBag size={17} />
                    <span>
                        Thank you for shopping with ESSENCE.
                    </span>
                </div>

            </div>
        </section>
    );
}

export default RecentOrders;

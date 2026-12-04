
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import {
    getCartItems,
    fetchBackendCart,
    updateCartQuantity,
    removeFromCart,
} from "../services/cartService";

import "./Cart.css";

const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2,
    });

const getProductImage = (item) =>
    item.thumbnailUrl ||
    item.imageUrl ||
    item.primaryImage?.imageUrl ||
    item.images?.find((image) => image.primary)?.imageUrl ||
    item.images?.[0]?.imageUrl ||
    "";

const Cart = () => {
    const navigate = useNavigate();

    const [cartItems, setCartItems] = useState(getCartItems());
    const [loading, setLoading] = useState(true);
    const [updatingItem, setUpdatingItem] = useState(null);

    useEffect(() => {
        let mounted = true;

        const loadCart = async () => {
            try {
                const email =
                    localStorage.getItem("userEmail") ||
                    JSON.parse(localStorage.getItem("user") || "{}").email;

                if (email) {
                    const items = await fetchBackendCart(email);

                    if (mounted) {
                        setCartItems(items);
                    }
                } else if (mounted) {
                    setCartItems(getCartItems());
                }
            } catch (error) {
                console.error("Cart loading failed:", error);

                if (mounted) {
                    toast.error(
                        error.response?.data?.message ||
                        error.message ||
                        "Unable to load your cart."
                    );
                    setCartItems(getCartItems());
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        loadCart();

        const handleCartUpdate = () => {
            setCartItems(getCartItems());
        };

        window.addEventListener("cartUpdated", handleCartUpdate);

        return () => {
            mounted = false;
            window.removeEventListener("cartUpdated", handleCartUpdate);
        };
    }, []);

    const subtotal = cartItems.reduce(
        (total, item) =>
            total + Number(item.price || 0) * Number(item.quantity || 0),
        0
    );

    const totalQuantity = cartItems.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    const handleQuantityChange = async (item, quantity) => {
        if (quantity < 1 || updatingItem !== null) return;

        setUpdatingItem(item.id);

        try {
            const updatedCart = await updateCartQuantity(item.id, quantity);
            setCartItems(updatedCart);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to update quantity."
            );
        } finally {
            setUpdatingItem(null);
        }
    };

    const handleRemoveItem = async (item) => {
        if (updatingItem !== null) return;

        setUpdatingItem(item.id);

        try {
            const updatedCart = await removeFromCart(item.id);
            setCartItems(updatedCart);
            toast.success(`${item.name || "Product"} removed from cart`);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to remove item."
            );
        } finally {
            setUpdatingItem(null);
        }
    };

    const handleCheckout = () => {
        if (cartItems.length === 0) {
            toast.info("Your cart is empty");
            return;
        }

        navigate("/checkout");
    };

    if (loading) {
        return (
            <main className="essence-cart-page">
                <div className="essence-cart-container">
                    <p>Loading your shopping bag...</p>
                </div>
            </main>
        );
    }

    return (
        <main className="essence-cart-page">
            <div className="essence-cart-container">
                <button
                    type="button"
                    className="essence-continue-shopping"
                    onClick={() => navigate("/products")}
                >
                    <span aria-hidden="true">←</span> Continue Shopping
                </button>

                <div className="essence-cart-heading">
                    <p className="essence-cart-eyebrow">YOUR SHOPPING BAG</p>
                    <h1>Shopping Cart</h1>
                    <p className="essence-cart-count">
                        You have {totalQuantity}{" "}
                        {totalQuantity === 1 ? "item" : "items"} in your cart.
                    </p>
                </div>

                {cartItems.length === 0 ? (
                    <section className="essence-empty-cart">
                        <div className="essence-empty-cart-icon" aria-hidden="true">
                            ♡
                        </div>
                        <h2>Your shopping bag is empty</h2>
                        <p>Discover something beautiful for your collection.</p>

                        <button
                            type="button"
                            className="essence-primary-button"
                            onClick={() => navigate("/products")}
                        >
                            Explore Products
                        </button>
                    </section>
                ) : (
                    <div className="essence-cart-layout">
                        <section className="essence-cart-products">
                            <div className="essence-cart-table-heading">
                                <span>Product</span>
                                <span>Price</span>
                                <span>Quantity</span>
                                <span>Total</span>
                            </div>

                            {cartItems.map((item) => {
                                const price = Number(item.price || 0);
                                const quantity = Number(item.quantity || 1);
                                const image = getProductImage(item);
                                const isUpdating = updatingItem === item.id;

                                return (
                                    <article
                                        className="essence-cart-item"
                                        key={item.cartItemId || item.id}
                                    >
                                        <div className="essence-cart-product">
                                            <div className="essence-cart-product-image">
                                                {image ? (
                                                    <img
                                                        src={image}
                                                        alt={item.name || "Product"}
                                                    />
                                                ) : (
                                                    <div className="essence-cart-image-placeholder">
                                                        <span>ESSENCE</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="essence-cart-product-info">
                                                <h2>{item.name || "Product"}</h2>

                                                {item.brandName && (
                                                    <p className="essence-cart-brand">
                                                        {item.brandName}
                                                    </p>
                                                )}

                                                <button
                                                    type="button"
                                                    className="essence-remove-button"
                                                    disabled={isUpdating}
                                                    onClick={() => handleRemoveItem(item)}
                                                >
                                                    {isUpdating ? "Please wait..." : "Remove"}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="essence-cart-price">
                                            <span className="essence-mobile-label">Price</span>
                                            <span>₹{formatPrice(price)}</span>
                                        </div>

                                        <div className="essence-cart-quantity">
                                            <span className="essence-mobile-label">Quantity</span>

                                            <div className="essence-quantity-control">
                                                <button
                                                    type="button"
                                                    aria-label={`Decrease quantity of ${item.name}`}
                                                    disabled={quantity <= 1 || isUpdating}
                                                    onClick={() =>
                                                        handleQuantityChange(item, quantity - 1)
                                                    }
                                                >
                                                    −
                                                </button>

                                                <span>{quantity}</span>

                                                <button
                                                    type="button"
                                                    aria-label={`Increase quantity of ${item.name}`}
                                                    disabled={isUpdating}
                                                    onClick={() =>
                                                        handleQuantityChange(item, quantity + 1)
                                                    }
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>

                                        <div className="essence-cart-line-total">
                                            <span className="essence-mobile-label">Total</span>
                                            <strong>
                                                ₹{formatPrice(price * quantity)}
                                            </strong>
                                        </div>
                                    </article>
                                );
                            })}
                        </section>

                        <aside className="essence-order-summary">
                            <h2>Order Summary</h2>

                            <div className="essence-summary-row">
                                <span>
                                    Subtotal ({totalQuantity}{" "}
                                    {totalQuantity === 1 ? "item" : "items"})
                                </span>
                                <strong>₹{formatPrice(subtotal)}</strong>
                            </div>

                            <div className="essence-summary-row">
                                <span>Shipping</span>
                                <strong className="essence-free-shipping">Free</strong>
                            </div>

                            <div className="essence-summary-row">
                                <span>Taxes</span>
                                <span className="essence-tax-note">
                                    Calculated at checkout
                                </span>
                            </div>

                            <div className="essence-summary-total">
                                <span>Total</span>
                                <strong>₹{formatPrice(subtotal)}</strong>
                            </div>

                            <button
                                type="button"
                                className="essence-checkout-button"
                                onClick={handleCheckout}
                            >
                                Proceed to Checkout
                                <span aria-hidden="true">→</span>
                            </button>

                            <p className="essence-cart-secure-note">
                                <span aria-hidden="true">♧</span>
                                Secure checkout for your shopping experience.
                            </p>
                        </aside>
                    </div>
                )}
            </div>
        </main>
    );
};

export default Cart;

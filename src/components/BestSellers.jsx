
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Star, ArrowRight } from "lucide-react";
import { toast } from "react-toastify";

import { getProducts } from "../services/productService";
import { addToCart as saveProductToCart } from "../services/cartService";

import "./BestSellers.css";

function BestSellers() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getProducts({
                    page: 0,
                    size: 8,
                    sortBy: "newest",
                });

                // Supports both paginated and array responses
                const productList = Array.isArray(response)
                    ? response
                    : response?.content || response?.products || [];

                if (isMounted) {
                    setProducts(productList);
                }
            } catch (err) {
                console.error("Failed to load best sellers:", err);

                if (isMounted) {
                    setError("Unable to load products right now.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchProducts();

        return () => {
            isMounted = false;
        };
    }, []);

    const formatPrice = (price) =>
        Number(price || 0).toLocaleString("en-IN");

    const getProductImage = (product) => {
        if (product.thumbnailUrl) {
            return product.thumbnailUrl;
        }

        const primaryImage = product.images?.find(
            (image) => image.primaryImage
        );

        return (
            primaryImage?.imageUrl ||
            product.images?.[0]?.imageUrl ||
            ""
        );
    };

    // Add product to backend cart
    const handleAddToCart = async (product) => {
        const stock = Number(product.stockQuantity ?? 0);

        if (stock <= 0) {
            toast.error("This product is out of stock");
            return;
        }

        try {
            await saveProductToCart(product, 1);

            toast.success(`${product.name} added to your bag`);
        } catch (error) {
            console.error("Failed to add product to cart:", error);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to add product to cart"
            );
        }
    };

    return (
        <section className="best-sellers-section">
            <div className="best-sellers-container">
                <div className="best-sellers-heading">
                    <div>
                        <p className="best-sellers-eyebrow">
                            OUR COLLECTION
                        </p>

                        <h2>Best Sellers</h2>

                        <p className="best-sellers-subtitle">
                            Discover pieces loved by our customers.
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className="best-sellers-view-all"
                    >
                        View All
                        <ArrowRight size={16} />
                    </Link>
                </div>

                {loading && (
                    <div className="best-sellers-message">
                        Loading products...
                    </div>
                )}

                {!loading && error && (
                    <div className="best-sellers-message">
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !error && products.length === 0 && (
                    <div className="best-sellers-message">
                        No products available yet.
                    </div>
                )}

                {!loading && !error && products.length > 0 && (
                    <div className="best-sellers-grid">
                        {products.map((product) => {
                            const image = getProductImage(product);
                            const stock = Number(product.stockQuantity ?? 0);

                            const hasDiscount =
                                product.mrp != null &&
                                Number(product.mrp) > Number(product.price);

                            const discount = hasDiscount
                                ? Math.round(
                                    ((Number(product.mrp) -
                                        Number(product.price)) /
                                        Number(product.mrp)) *
                                    100
                                )
                                : 0;

                            return (
                                <article
                                    className="best-seller-card"
                                    key={product.id}
                                >
                                    <Link
                                        to={`/products/${product.id}`}
                                        className="best-seller-image-link"
                                    >
                                        <div className="best-seller-image">
                                            {image ? (
                                                <img
                                                    src={image}
                                                    alt={product.name}
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="best-seller-image-placeholder">
                                                    ESSENCE
                                                </div>
                                            )}

                                            {discount > 0 && (
                                                <span className="best-seller-discount">
                                                    {discount}% OFF
                                                </span>
                                            )}
                                        </div>
                                    </Link>

                                    <div className="best-seller-info">
                                        <p className="best-seller-category">
                                            {product.categoryName || "Collection"}
                                        </p>

                                        <Link
                                            to={`/products/${product.id}`}
                                            className="best-seller-name"
                                        >
                                            {product.name}
                                        </Link>

                                        <div className="best-seller-rating">
                                            <Star
                                                size={14}
                                                fill="currentColor"
                                            />

                                            <span>
                                                {Number(
                                                    product.averageRating ?? 0
                                                ).toFixed(1)}
                                            </span>

                                            <span>
                                                ({product.totalReviews ?? 0})
                                            </span>
                                        </div>

                                        <div className="best-seller-price">
                                            <span>
                                                ₹{formatPrice(product.price)}
                                            </span>

                                            {hasDiscount && (
                                                <del>
                                                    ₹{formatPrice(product.mrp)}
                                                </del>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            className="best-seller-add-button"
                                            onClick={() => handleAddToCart(product)}
                                            disabled={stock <= 0}
                                        >
                                            <ShoppingBag size={16} />

                                            {stock > 0
                                                ? "Add to Bag"
                                                : "Out of Stock"}
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}

export default BestSellers;

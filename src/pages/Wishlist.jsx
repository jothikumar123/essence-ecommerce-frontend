
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Heart,
    ShoppingBag,
    Trash2,
    ArrowLeft,
    RefreshCw,
    Package
} from "lucide-react";
import { toast } from "react-toastify";
import {
    getWishlist,
    removeFromWishlist,
    clearWishlist
} from "../services/wishlistService";
import { addToCart } from "../services/cartService";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Wishlist.css";

function Wishlist() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [removingId, setRemovingId] = useState(null);
    const [addingId, setAddingId] = useState(null);
    const [clearing, setClearing] = useState(false);

    const loadWishlist = useCallback(async () => {
        try {
            setLoading(true);

            const result = await getWishlist();

            setProducts(
                Array.isArray(result?.products)
                    ? result.products
                    : []
            );
        } catch (error) {
            console.error("Wishlist loading error:", error);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to load your wishlist."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadWishlist();
    }, [loadWishlist]);

    const handleRemove = async (productId) => {
        try {
            setRemovingId(productId);

            const result = await removeFromWishlist(productId);

            setProducts(
                Array.isArray(result?.products)
                    ? result.products
                    : products.filter(
                        (product) => product.id !== productId
                    )
            );

            toast.success("Product removed from wishlist.");
        } catch (error) {
            console.error("Remove wishlist error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to remove product."
            );
        } finally {
            setRemovingId(null);
        }
    };

    const handleClearWishlist = async () => {
        if (products.length === 0) return;

        const confirmed = window.confirm(
            "Are you sure you want to clear your entire wishlist?"
        );

        if (!confirmed) return;

        try {
            setClearing(true);

            await clearWishlist();

            setProducts([]);

            toast.success("Wishlist cleared successfully.");
        } catch (error) {
            console.error("Clear wishlist error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to clear wishlist."
            );
        } finally {
            setClearing(false);
        }
    };

    const handleAddToCart = async (product) => {
        try {
            setAddingId(product.id);

            await addToCart(product, 1);

            toast.success(`${product.name} added to your cart.`);
        } catch (error) {
            console.error("Add to cart error:", error);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to add product to cart."
            );
        } finally {
            setAddingId(null);
        }
    };

    const formatPrice = (price) =>
        Number(price || 0).toLocaleString("en-IN");

    return (
        <>
            <Navbar />

            <main className="wishlist-page">
                <div className="wishlist-container">

                    <Link to="/products" className="wishlist-back-link">
                        <ArrowLeft size={16} />
                        Continue Shopping
                    </Link>

                    <div className="wishlist-header">
                        <div>
                            <p className="wishlist-eyebrow">
                                YOUR PERSONAL COLLECTION
                            </p>

                            <h1>
                                <Heart size={27} />
                                My Wishlist
                            </h1>

                            <p>
                                Save your favourite products and find them
                                whenever you need them.
                            </p>
                        </div>

                        {products.length > 0 && (
                            <div className="wishlist-header-actions">
                                <button
                                    type="button"
                                    className="wishlist-refresh-button"
                                    onClick={loadWishlist}
                                    disabled={loading}
                                >
                                    <RefreshCw size={16} />
                                    Refresh
                                </button>

                                <button
                                    type="button"
                                    className="wishlist-clear-button"
                                    onClick={handleClearWishlist}
                                    disabled={clearing}
                                >
                                    <Trash2 size={16} />
                                    {clearing ? "Clearing..." : "Clear Wishlist"}
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="wishlist-count">
                        <span>
                            {products.length} saved{" "}
                            {products.length === 1 ? "product" : "products"}
                        </span>
                    </div>

                    {loading ? (
                        <div className="wishlist-loading">
                            Loading your wishlist...
                        </div>
                    ) : products.length === 0 ? (
                        <div className="wishlist-empty">
                            <div className="wishlist-empty-icon">
                                <Heart size={42} />
                            </div>

                            <h2>Your wishlist is empty</h2>

                            <p>
                                You haven't saved any products yet.
                                Explore our collection and save your favourites.
                            </p>

                            <button
                                type="button"
                                className="wishlist-shop-button"
                                onClick={() => navigate("/products")}
                            >
                                <ShoppingBag size={17} />
                                Explore Products
                            </button>
                        </div>
                    ) : (
                        <section className="wishlist-grid">
                            {products.map((product) => {
                                const image =
                                    product.thumbnailUrl ||
                                    product.images?.find(
                                        (item) => item.primaryImage
                                    )?.imageUrl ||
                                    product.images?.[0]?.imageUrl ||
                                    "";

                                const stock = Number(
                                    product.stockQuantity ?? 0
                                );

                                return (
                                    <article
                                        className="wishlist-card"
                                        key={product.id}
                                    >
                                        <Link
                                            to={`/products/${product.id}`}
                                            className="wishlist-product-image"
                                        >
                                            {image ? (
                                                <img
                                                    src={image}
                                                    alt={product.name}
                                                />
                                            ) : (
                                                <div className="wishlist-image-placeholder">
                                                    <Package size={35} />
                                                </div>
                                            )}
                                        </Link>

                                        <button
                                            type="button"
                                            className="wishlist-remove-button"
                                            title="Remove from wishlist"
                                            disabled={
                                                removingId === product.id
                                            }
                                            onClick={() =>
                                                handleRemove(product.id)
                                            }
                                        >
                                            <Heart
                                                size={19}
                                                fill="currentColor"
                                            />
                                        </button>

                                        <div className="wishlist-card-content">
                                            <p className="wishlist-product-category">
                                                {product.categoryName || "Product"}
                                            </p>

                                            <Link
                                                to={`/products/${product.id}`}
                                                className="wishlist-product-name"
                                            >
                                                {product.name}
                                            </Link>

                                            <div className="wishlist-product-rating">
                                                ★{" "}
                                                {Number(
                                                    product.averageRating || 0
                                                ).toFixed(1)}
                                                <span>
                                                    ({product.totalReviews || 0})
                                                </span>
                                            </div>

                                            <div className="wishlist-product-price">
                                                ₹{formatPrice(product.price)}
                                            </div>

                                            <p
                                                className={
                                                    stock > 0
                                                        ? "wishlist-stock available"
                                                        : "wishlist-stock unavailable"
                                                }
                                            >
                                                {stock > 0
                                                    ? `In stock · ${stock} available`
                                                    : "Out of stock"}
                                            </p>

                                            <div className="wishlist-card-actions">
                                                <button
                                                    type="button"
                                                    className="wishlist-cart-button"
                                                    disabled={
                                                        stock <= 0 ||
                                                        addingId === product.id
                                                    }
                                                    onClick={() =>
                                                        handleAddToCart(product)
                                                    }
                                                >
                                                    <ShoppingBag size={16} />
                                                    {addingId === product.id
                                                        ? "Adding..."
                                                        : stock > 0
                                                            ? "Add to Cart"
                                                            : "Out of Stock"}
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </section>
                    )}
                </div>
            </main>

            <Footer />
        </>
    );
}

export default Wishlist;

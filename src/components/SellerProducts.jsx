
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Edit,
    Plus,
    RefreshCw,
    Trash2,
    Package,
    LayoutDashboard,
    Star,
    ShoppingBag,
    ShoppingCart,
    ClipboardList
} from "lucide-react";
import { toast } from "react-toastify";
import {
    deleteSellerProduct,
    getMyProducts
} from "../services/sellerService";
import "./SellerProducts.css";

function SellerProducts() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);

    const loadProducts = useCallback(async () => {
        try {
            setLoading(true);

            const result = await getMyProducts();
            setProducts(result?.content || []);
        } catch (error) {
            console.error("Seller products error:", error);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to load your products."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        Promise.resolve().then(loadProducts);
    }, [loadProducts]);

    const handleDelete = async (productId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(productId);

            await deleteSellerProduct(productId);

            toast.success("Product deleted successfully.");
            await loadProducts();
        } catch (error) {
            console.error("Delete product error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to delete product."
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <main className="seller-products-page">
            <div className="seller-products-container">

                {/* Seller Dashboard Header */}
                <div className="seller-products-header">
                    <div>
                        <p className="seller-eyebrow">
                            ESSENCE SELLER CENTRE
                        </p>

                        <h1>Seller Dashboard</h1>

                        <p className="seller-subtitle">
                            Manage your products, reviews and store activities.
                        </p>
                    </div>

                    <div className="seller-header-actions">
                        <button
                            type="button"
                            className="seller-refresh-button"
                            onClick={loadProducts}
                            disabled={loading}
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>

                        <button
                            type="button"
                            className="seller-add-button"
                            onClick={() => navigate("/seller/add-product")}
                        >
                            <Plus size={18} />
                            Add Product
                        </button>
                    </div>
                </div>

                {/* Seller Dashboard Navigation */}
                <nav className="seller-dashboard-navigation">
                    <Link
                        to="/seller/dashboard"
                        className="seller-dashboard-nav-link active"
                    >
                        <LayoutDashboard size={17} />
                        Dashboard
                    </Link>

                    <Link
                        to="/seller/dashboard"
                        className="seller-dashboard-nav-link"
                    >
                        <Package size={17} />
                        My Products
                    </Link>

                    <Link
                        to="/seller/add-product"
                        className="seller-dashboard-nav-link"
                    >
                        <Plus size={17} />
                        Add Product
                    </Link>

                    <Link
                        to="/seller/reviews"
                        className="seller-dashboard-nav-link"
                    >
                        <Star size={17} />
                        Manage Reviews
                    </Link>

                    <Link
                        to="/products"
                        className="seller-dashboard-nav-link"
                    >
                        <ShoppingBag size={17} />
                        Shop Products
                    </Link>

                    <Link
                        to="/cart"
                        className="seller-dashboard-nav-link"
                    >
                        <ShoppingCart size={17} />
                        My Cart
                    </Link>

                    <Link
                        to="/my-orders"
                        className="seller-dashboard-nav-link"
                    >
                        <ClipboardList size={17} />
                        My Orders
                    </Link>
                </nav>

                {/* Product Summary */}
                <div className="seller-summary-card">
                    <div className="seller-summary-icon">
                        <Package size={23} />
                    </div>

                    <div>
                        <span>Total Products</span>
                        <strong>{products.length}</strong>
                    </div>
                </div>

                {/* Product List */}
                <section
                    className="seller-products-section"
                    id="seller-product-list"
                >
                    <div className="seller-section-heading">
                        <h2>My Products</h2>
                        <span>{products.length} products</span>
                    </div>

                    {loading ? (
                        <div className="seller-message">
                            Loading your products...
                        </div>
                    ) : products.length === 0 ? (
                        <div className="seller-empty-state">
                            <Package size={42} />

                            <h3>No products yet</h3>

                            <p>
                                Add your first product to start selling.
                            </p>

                            <button
                                type="button"
                                className="seller-add-button"
                                onClick={() =>
                                    navigate("/seller/add-product")
                                }
                            >
                                <Plus size={17} />
                                Add Your First Product
                            </button>
                        </div>
                    ) : (
                        <div className="seller-table-wrapper">
                            <table className="seller-products-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Brand</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Stock</th>
                                        <th>Rating</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {products.map((product) => (
                                        <tr key={product.id}>
                                            <td>
                                                <div className="seller-product-info">
                                                    {product.thumbnailUrl ? (
                                                        <img
                                                            src={product.thumbnailUrl}
                                                            alt={product.name}
                                                        />
                                                    ) : (
                                                        <div className="seller-product-placeholder">
                                                            <Package size={20} />
                                                        </div>
                                                    )}

                                                    <strong>
                                                        {product.name}
                                                    </strong>
                                                </div>
                                            </td>

                                            <td>
                                                {product.brandName || "—"}
                                            </td>

                                            <td>
                                                {product.categoryName || "—"}
                                            </td>

                                            <td>
                                                ₹
                                                {Number(
                                                    product.price || 0
                                                ).toLocaleString("en-IN")}
                                            </td>

                                            <td>
                                                {product.stockQuantity ?? 0}
                                            </td>

                                            <td>
                                                {Number(
                                                    product.averageRating || 0
                                                ).toFixed(1)}
                                                {" "}(
                                                {product.totalReviews || 0})
                                            </td>

                                            <td>
                                                <div className="seller-action-buttons">
                                                    <Link
                                                        to={`/seller/edit-product/${product.id}`}
                                                        className="seller-edit-button"
                                                        title="Edit product"
                                                    >
                                                        <Edit size={16} />
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        className="seller-delete-button"
                                                        title="Delete product"
                                                        disabled={
                                                            deletingId === product.id
                                                        }
                                                        onClick={() =>
                                                            handleDelete(product.id)
                                                        }
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}

export default SellerProducts;


import React, { useCallback, useEffect, useState } from "react";
import { getMyProducts } from "../services/sellerService";
import {
    getProductReviews,
    addProductReview,
    updateProductReview,
    deleteProductReview
} from "../services/sellerReviewService";
import "./SellerReviews.css";

const getResponseData = (response) => {
    let result = response?.data ?? response;

    if (result?.data !== undefined) {
        result = result.data;
    }

    return result;
};

const emptyForm = {
    reviewerName: "",
    rating: 5,
    reviewTitle: "",
    reviewText: ""
};

const SellerReviews = ({ email: emailProp }) => {
    const email =
        emailProp ||
        localStorage.getItem("email") ||
        localStorage.getItem("userEmail");

    const [products, setProducts] = useState([]);
    const [selectedProductId, setSelectedProductId] = useState("");
    const [reviews, setReviews] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingReviewId, setEditingReviewId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const loadProducts = useCallback(async () => {
        if (!email) {
            setError("Seller email not found. Please log in again.");
            setLoading(false);
            return;
        }

        try {
            const response = await getMyProducts(email);
            const result = getResponseData(response);
            const productList = Array.isArray(result)
                ? result
                : result?.content || result?.products || [];

            setProducts(productList);

            if (productList.length > 0) {
                setSelectedProductId(String(productList[0].id));
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your products."
            );
        } finally {
            setLoading(false);
        }
    }, [email]);

    const loadReviews = useCallback(async () => {
        if (!selectedProductId) {
            setReviews([]);
            return;
        }

        try {
            setError("");
            const response = await getProductReviews(selectedProductId);
            const result = getResponseData(response);

            setReviews(Array.isArray(result) ? result : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load product reviews."
            );
        }
    }, [selectedProductId]);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    useEffect(() => {
        loadReviews();
    }, [loadReviews]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: name === "rating" ? Number(value) : value
        }));
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingReviewId(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!email || !selectedProductId) {
            setError("Please select a product and log in as a seller.");
            return;
        }

        if (
            !form.reviewerName.trim() ||
            !form.reviewTitle.trim() ||
            !form.reviewText.trim()
        ) {
            setError("Please complete all review fields.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            if (editingReviewId) {
                await updateProductReview(
                    editingReviewId,
                    email,
                    form
                );
                setMessage("Review updated successfully.");
            } else {
                await addProductReview(
                    selectedProductId,
                    email,
                    form
                );
                setMessage("Review added successfully.");
            }

            resetForm();
            await loadReviews();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save the review."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (review) => {
        setEditingReviewId(review.id);
        setForm({
            reviewerName: review.reviewerName || "",
            rating: review.rating || 5,
            reviewTitle: review.reviewTitle || "",
            reviewText: review.reviewText || ""
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (reviewId) => {
        if (!window.confirm("Are you sure you want to delete this review?")) {
            return;
        }

        try {
            setError("");
            setMessage("");

            await deleteProductReview(reviewId, email);

            setMessage("Review deleted successfully.");
            if (editingReviewId === reviewId) {
                resetForm();
            }

            await loadReviews();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete the review."
            );
        }
    };

    const selectedProduct = products.find(
        (product) => String(product.id) === String(selectedProductId)
    );

    const averageRating = reviews.length
        ? (
            reviews.reduce((total, review) => total + Number(review.rating), 0) /
            reviews.length
        ).toFixed(1)
        : "0.0";

    if (loading) {
        return <div className="seller-reviews-page">Loading products...</div>;
    }

    return (
        <main className="seller-reviews-page">
            <header className="seller-reviews-header">
                <div>
                    <h1>Product Reviews</h1>
                    <p>Manage seller-provided reviews for your products.</p>
                </div>
            </header>

            {error && <div className="seller-review-alert error">{error}</div>}
            {message && (
                <div className="seller-review-alert success">{message}</div>
            )}

            <section className="seller-review-product-panel">
                <label htmlFor="review-product">Select Product</label>

                <select
                    id="review-product"
                    value={selectedProductId}
                    onChange={(event) => {
                        setSelectedProductId(event.target.value);
                        resetForm();
                        setMessage("");
                        setError("");
                    }}
                >
                    {products.map((product) => (
                        <option key={product.id} value={product.id}>
                            {product.name}
                        </option>
                    ))}
                </select>

                {selectedProduct && (
                    <div className="seller-review-summary">
                        <div>
                            <span className="seller-review-summary-number">
                                {averageRating} ★
                            </span>
                            <span>Average rating</span>
                        </div>
                        <div>
                            <span className="seller-review-summary-number">
                                {reviews.length}
                            </span>
                            <span>Total reviews</span>
                        </div>
                    </div>
                )}
            </section>

            {products.length === 0 ? (
                <p className="seller-review-empty">
                    You haven't added any products yet.
                </p>
            ) : (
                <>
                    <section className="seller-review-form-panel">
                        <h2>
                            {editingReviewId ? "Edit Review" : "Add New Review"}
                        </h2>

                        <form onSubmit={handleSubmit}>
                            <div className="seller-review-form-grid">
                                <div className="seller-review-field">
                                    <label htmlFor="reviewerName">
                                        Reviewer Name
                                    </label>
                                    <input
                                        id="reviewerName"
                                        name="reviewerName"
                                        value={form.reviewerName}
                                        onChange={handleChange}
                                        maxLength="150"
                                        required
                                    />
                                </div>

                                <div className="seller-review-field">
                                    <label htmlFor="rating">Rating</label>
                                    <select
                                        id="rating"
                                        name="rating"
                                        value={form.rating}
                                        onChange={handleChange}
                                        required
                                    >
                                        {[5, 4, 3, 2, 1].map((rating) => (
                                            <option key={rating} value={rating}>
                                                {rating} / 5 stars
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="seller-review-field full">
                                    <label htmlFor="reviewTitle">
                                        Review Title
                                    </label>
                                    <input
                                        id="reviewTitle"
                                        name="reviewTitle"
                                        value={form.reviewTitle}
                                        onChange={handleChange}
                                        maxLength="200"
                                        required
                                    />
                                </div>

                                <div className="seller-review-field full">
                                    <label htmlFor="reviewText">
                                        Review Description
                                    </label>
                                    <textarea
                                        id="reviewText"
                                        name="reviewText"
                                        value={form.reviewText}
                                        onChange={handleChange}
                                        rows="5"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="seller-review-form-actions">
                                {editingReviewId && (
                                    <button
                                        type="button"
                                        className="seller-review-cancel"
                                        onClick={resetForm}
                                    >
                                        Cancel
                                    </button>
                                )}

                                <button
                                    type="submit"
                                    className="seller-review-submit"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingReviewId
                                            ? "Update Review"
                                            : "Add Review"}
                                </button>
                            </div>
                        </form>
                    </section>

                    <section className="seller-review-list-panel">
                        <h2>Existing Reviews</h2>

                        {reviews.length === 0 ? (
                            <p className="seller-review-empty">
                                No reviews added for this product yet.
                            </p>
                        ) : (
                            <div className="seller-review-list">
                                {reviews.map((review) => (
                                    <article
                                        className="seller-review-card"
                                        key={review.id}
                                    >
                                        <div className="seller-review-card-top">
                                            <div>
                                                <h3>{review.reviewTitle}</h3>
                                                <p>{review.reviewerName}</p>
                                            </div>
                                            <span className="seller-review-stars">
                                                {"★".repeat(review.rating)}
                                                {"☆".repeat(5 - review.rating)}
                                            </span>
                                        </div>

                                        <p className="seller-review-description">
                                            {review.reviewText}
                                        </p>

                                        <span className="seller-review-source">
                                            Seller-provided review
                                        </span>

                                        <div className="seller-review-card-actions">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(review)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="delete"
                                                onClick={() => handleDelete(review.id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </>
            )}
        </main>
    );
};

export default SellerReviews;

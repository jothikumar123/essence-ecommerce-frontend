
import React, { useEffect, useState } from "react";
import { getProductReviews } from "../services/sellerReviewService";
import "./ProductReviews.css";

const getResponseData = (response) => {
    let result = response?.data ?? response;

    if (result?.data !== undefined) {
        result = result.data;
    }

    return result;
};

const ProductReviews = ({ productId, averageRating, totalReviews }) => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const loadReviews = async () => {
            if (!productId) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const response = await getProductReviews(productId);
                const result = getResponseData(response);

                if (active) {
                    setReviews(Array.isArray(result) ? result : []);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load product reviews."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadReviews();

        return () => {
            active = false;
        };
    }, [productId]);

    const calculatedRating = reviews.length
        ? (
            reviews.reduce(
                (sum, review) => sum + Number(review.rating),
                0
            ) / reviews.length
        ).toFixed(1)
        : Number(averageRating || 0).toFixed(1);

    const calculatedCount = reviews.length || Number(totalReviews || 0);

    return (
        <section className="product-reviews-section">
            <div className="product-reviews-heading">
                <div>
                    <h2>Customer Product Information</h2>
                    <p>Ratings and reviews provided by the seller.</p>
                </div>
            </div>

            <div className="product-reviews-summary">
                <div className="product-reviews-average">
                    <strong>{calculatedRating}</strong>
                    <span className="product-review-stars">
                        {"★".repeat(Math.round(Number(calculatedRating)))}
                        {"☆".repeat(5 - Math.round(Number(calculatedRating)))}
                    </span>
                    <span>{calculatedCount} reviews</span>
                </div>

                <span className="product-review-disclaimer">
                    Seller-provided ratings and reviews
                </span>
            </div>

            {loading ? (
                <p className="product-reviews-message">
                    Loading reviews...
                </p>
            ) : error ? (
                <p className="product-reviews-error">{error}</p>
            ) : reviews.length === 0 ? (
                <p className="product-reviews-message">
                    No written reviews available for this product yet.
                </p>
            ) : (
                <div className="product-reviews-list">
                    {reviews.map((review) => (
                        <article
                            className="product-review-card"
                            key={review.id}
                        >
                            <div className="product-review-card-header">
                                <div>
                                    <h3>{review.reviewTitle}</h3>
                                    <p>{review.reviewerName}</p>
                                </div>

                                <span className="product-review-stars">
                                    {"★".repeat(Number(review.rating))}
                                    {"☆".repeat(5 - Number(review.rating))}
                                </span>
                            </div>

                            <p className="product-review-text">
                                {review.reviewText}
                            </p>

                            <span className="product-review-source">
                                Seller-provided review
                            </span>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
};

export default ProductReviews;

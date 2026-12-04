
import api from "./productService";

export const getProductReviews = async (productId) => {
    const response = await api.get(`/products/${productId}/reviews`);
    return response.data;
};

export const addProductReview = async (productId, email, reviewData) => {
    const response = await api.post(
        `/products/${productId}/reviews`,
        reviewData,
        { params: { email } }
    );
    return response.data;
};

export const updateProductReview = async (reviewId, email, reviewData) => {
    const response = await api.put(
        `/reviews/${reviewId}`,
        reviewData,
        { params: { email } }
    );
    return response.data;
};

export const deleteProductReview = async (reviewId, email) => {
    const response = await api.delete(
        `/reviews/${reviewId}`,
        { params: { email } }
    );
    return response.data;
};

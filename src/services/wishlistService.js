
import api from "./productService";

const getUserEmail = () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const email =
        localStorage.getItem("userEmail") ||
        user.email;

    if (!email) {
        throw new Error("Please login to access your wishlist.");
    }

    return email;
};

export const getWishlist = async () => {
    const response = await api.get("/wishlist", {
        params: { email: getUserEmail() }
    });

    return response.data?.data;
};

export const addToWishlist = async (productId) => {
    const response = await api.post(
        `/wishlist/${productId}`,
        null,
        { params: { email: getUserEmail() } }
    );

    return response.data?.data;
};

export const removeFromWishlist = async (productId) => {
    const response = await api.delete(
        `/wishlist/${productId}`,
        { params: { email: getUserEmail() } }
    );

    return response.data?.data;
};

export const checkWishlist = async (productId) => {
    const response = await api.get(
        `/wishlist/${productId}/check`,
        { params: { email: getUserEmail() } }
    );

    return response.data?.data?.inWishlist ?? false;
};

export const clearWishlist = async () => {
    const response = await api.delete("/wishlist/clear", {
        params: { email: getUserEmail() }
    });

    return response.data;
};

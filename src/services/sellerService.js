
import api from "./productService";

const getSellerEmail = () => {
    const email = localStorage.getItem("userEmail");

    if (!email) {
        throw new Error("Please login first.");
    }

    return email;
};

export const getMyProducts = async (page = 0, size = 50) => {
    const response = await api.get("/products/my-products", {
        params: { email: getSellerEmail(), page, size },
    });

    return response.data.data;
};

export const deleteSellerProduct = async (productId) => {
    const response = await api.delete(`/products/${productId}`, {
        params: { email: getSellerEmail() },
    });

    return response.data;
};

export const getBrands = async () => {
    const response = await api.get("/brands");
    return response.data.data;
};

export const getCategories = async () => {
    const response = await api.get("/categories");
    return response.data.data;
};

export const createSellerProduct = async (productData) => {
    const response = await api.post("/products", productData, {
        params: { email: getSellerEmail() },
    });

    return response.data.data;
};

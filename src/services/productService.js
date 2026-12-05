
import axios from "axios";

// Axios instance for ESSENCE ecommerce backend
const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Get all products with pagination, filters, search and sorting
export const getProducts = async ({
    page = 0,
    size = 8,
    categoryId,
    brandId,
    minPrice,
    maxPrice,
    keyword,
    sortBy = "newest",
} = {}) => {
    const response = await api.get("/products", {
        params: {
            page,
            size,
            categoryId,
            brandId,
            minPrice,
            maxPrice,
            keyword,
            sortBy,
        },
    });

    return response.data.data;
};

// Get a single product by its ID
export const getProductById = async (productId) => {
    const response = await api.get(`/products/${productId}`);

    return response.data.data;
};

// Export Axios instance for other API services
export default api;

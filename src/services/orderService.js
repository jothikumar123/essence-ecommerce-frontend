
import api from "./productService";

// Place a new order
export const placeOrder = async (email, orderRequest) => {
    const response = await api.post("/orders", orderRequest, {
        params: { email },
    });

    return response.data;
};

// Get logged-in user's orders
export const getMyOrders = async (email, page = 0, size = 10) => {
    const response = await api.get("/orders", {
        params: {
            email,
            page,
            size,
        },
    });

    return response.data;
};

// Get a particular order
export const getOrderById = async (orderId, email) => {
    const response = await api.get(`/orders/${orderId}`, {
        params: { email },
    });

    return response.data;
};

// Cancel an order
export const cancelOrder = async (orderId, email, reason = "") => {
    const response = await api.patch(
        `/orders/${orderId}/cancel`,
        null,
        {
            params: {
                email,
                reason,
            },
        }
    );

    return response.data;
};

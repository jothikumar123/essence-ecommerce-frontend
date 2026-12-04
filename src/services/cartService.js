
import api from "./productService";

const CART_KEY = "cart";
const CART_UPDATED_EVENT = "cartUpdated";

const getCurrentEmail = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    return localStorage.getItem("userEmail") || user.email || null;
  } catch {
    return localStorage.getItem("userEmail");
  }
};

export const getCartItems = () => {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
};

export const saveCartItems = (items) => {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CART_UPDATED_EVENT));
};

export const getCartCount = () =>
  getCartItems().reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

const mapBackendCart = (cart) =>
  (cart?.items || []).map((item) => ({
    id: item.productId,
    cartItemId: item.cartItemId,
    name: item.productName,
    price: Number(item.unitPrice || 0),
    thumbnailUrl: item.thumbnailUrl || "",
    quantity: Number(item.quantity || 1),
  }));

export const fetchBackendCart = async (email = getCurrentEmail()) => {
  if (!email) {
    saveCartItems([]);
    return [];
  }

  const response = await api.get("/cart", {
    params: { email },
  });

  if (!response.data?.success) {
    throw new Error(response.data?.message || "Unable to fetch cart.");
  }

  const items = mapBackendCart(response.data.data);
  saveCartItems(items);

  return items;
};

export const addToCart = async (product, quantity = 1) => {
  const email = getCurrentEmail();

  if (!email) {
    throw new Error("Please login before adding products to your cart.");
  }

  if (!product?.id) {
    throw new Error("Product ID is missing.");
  }

  if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
    throw new Error("Please select a valid quantity.");
  }

  await api.post("/cart/add", null, {
    params: {
      email,
      productId: product.id,
      quantity: Number(quantity),
    },
  });

  return fetchBackendCart(email);
};

export const updateCartQuantity = async (productId, quantity) => {
  const email = getCurrentEmail();

  if (!email) {
    throw new Error("Please login to update your cart.");
  }

  const item = getCartItems().find(
    (cartItem) => Number(cartItem.id) === Number(productId)
  );

  if (!item?.cartItemId) {
    throw new Error("Cart item ID is missing. Please refresh your cart.");
  }

  if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
    throw new Error("Please select a valid quantity.");
  }

  await api.put(
    `/cart/items/${item.cartItemId}`,
    null,
    {
      params: {
        email,
        quantity: Number(quantity),
      },
    }
  );

  return fetchBackendCart(email);
};

export const removeFromCart = async (productId) => {
  const email = getCurrentEmail();

  if (!email) {
    throw new Error("Please login to remove items from your cart.");
  }

  const item = getCartItems().find(
    (cartItem) => Number(cartItem.id) === Number(productId)
  );

  if (!item?.cartItemId) {
    throw new Error("Cart item ID is missing. Please refresh your cart.");
  }

  await api.delete(`/cart/items/${item.cartItemId}`, {
    params: { email },
  });

  return fetchBackendCart(email);
};

export const clearCart = async () => {
  const email = getCurrentEmail();

  if (email) {
    await api.delete("/cart/clear", {
      params: { email },
    });
  }

  saveCartItems([]);
};

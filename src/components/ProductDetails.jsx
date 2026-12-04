
import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Star,
  ArrowLeft,
  Heart,
} from "lucide-react";
import { toast } from "react-toastify";
import { getProductById } from "../services/productService";
import { addToCart } from "../services/cartService";
import {
  addToWishlist,
  removeFromWishlist,
  checkWishlist,
} from "../services/wishlistService";
import "./ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState("");
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function fetchProduct() {
      try {
        setLoading(true);
        setError("");

        const result = await getProductById(id);

        if (isMounted) {
          setProduct(result);

          const image =
            result?.thumbnailUrl ||
            result?.images?.find((img) => img.primaryImage)?.imageUrl ||
            result?.images?.[0]?.imageUrl ||
            "";

          setSelectedImage(image);
        }
      } catch (err) {
        console.error("Failed to load product:", err);

        if (isMounted) {
          setError("Unable to load this product.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Check whether this product is already in the wishlist.
  useEffect(() => {
    let isMounted = true;

    async function fetchWishlistStatus() {
      if (!product?.id) return;

      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const email = localStorage.getItem("userEmail") || user.email;

      if (!email) {
        setIsWishlisted(false);
        return;
      }

      try {
        const result = await checkWishlist(product.id);

        if (isMounted) {
          setIsWishlisted(Boolean(result));
        }
      } catch (err) {
        console.error("Wishlist status error:", err);
      }
    }

    fetchWishlistStatus();

    return () => {
      isMounted = false;
    };
  }, [product]);

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const getProductImages = () => {
    if (!product) return [];

    const images = product.images
      ?.map((image) => image.imageUrl)
      .filter(Boolean);

    if (product.thumbnailUrl) {
      return [
        product.thumbnailUrl,
        ...(images || []).filter(
          (image) => image !== product.thumbnailUrl
        ),
      ];
    }

    return images || [];
  };

  const handleAddToCart = () => {
    if (!product) return;

    const stock = Number(product.stockQuantity ?? 0);

    if (stock <= 0) {
      toast.error("This product is currently out of stock");
      return;
    }

    if (quantity > stock) {
      toast.warning(`Only ${stock} items are available`);
      return;
    }

    addToCart(product, quantity);

    toast.success(`${product.name} added to your bag`);
  };

  const handleWishlist = async () => {
    if (!product || wishlistLoading) return;

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const email = localStorage.getItem("userEmail") || user.email;

    if (!email) {
      toast.info("Please login to use your wishlist");
      navigate("/login");
      return;
    }

    try {
      setWishlistLoading(true);

      if (isWishlisted) {
        await removeFromWishlist(product.id);
        setIsWishlisted(false);
        toast.success("Removed from wishlist");
      } else {
        await addToWishlist(product.id);
        setIsWishlisted(true);
        toast.success("Added to wishlist");
      }
    } catch (err) {
      console.error("Wishlist update error:", err);
      toast.error(
        err.response?.data?.message || "Unable to update wishlist"
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="product-details-loading">
        Loading product...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-details-error">
        <h2>{error || "Product not found"}</h2>

        <Link to="/products">
          Back to Products
        </Link>
      </div>
    );
  }

  const stock = Number(product.stockQuantity ?? 0);
  const images = getProductImages();

  return (
    <section className="product-details-page">
      <div className="product-details-container">
        <Link to="/products" className="product-back-link">
          <ArrowLeft size={16} />
          Back to Products
        </Link>

        <div className="product-details-layout">
          <div className="product-details-gallery">
            <div className="product-details-main-image">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={product.name}
                />
              ) : (
                <div className="product-image-placeholder">
                  No image available
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="product-details-thumbnails">
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    className={
                      selectedImage === image
                        ? "product-thumbnail active"
                        : "product-thumbnail"
                    }
                    onClick={() => setSelectedImage(image)}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="product-details-info">
            <p className="product-details-category">
              {product.categoryName || "Product"}
            </p>

            <h1>{product.name}</h1>

            <div className="product-details-rating">
              <Star size={15} fill="currentColor" />

              <span>
                {Number(product.averageRating ?? 0).toFixed(1)}
              </span>

              <span>
                ({product.totalReviews ?? 0} reviews)
              </span>
            </div>

            <div className="product-details-price">
              <span className="product-current-price">
                ₹{formatPrice(product.price)}
              </span>

              {product.mrp != null &&
                Number(product.mrp) > Number(product.price) && (
                  <>
                    <span className="product-details-mrp">
                      ₹{formatPrice(product.mrp)}
                    </span>

                    <span className="product-details-discount">
                      {Math.round(
                        ((Number(product.mrp) -
                          Number(product.price)) /
                          Number(product.mrp)) *
                        100
                      )}
                      % off
                    </span>
                  </>
                )}
            </div>

            <p className="product-details-description">
              {product.description ||
                "Discover this product from our collection."}
            </p>

            <p className="product-details-stock">
              {stock > 0
                ? `In stock · ${stock} available`
                : "Currently out of stock"}
            </p>

            {stock > 0 && (
              <div className="product-details-quantity">
                <span>Quantity</span>

                <div className="quantity-control">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) =>
                        Math.max(1, current - 1)
                      )
                    }
                    disabled={quantity <= 1}
                  >
                    −
                  </button>

                  <span>{quantity}</span>

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) =>
                        Math.min(stock, current + 1)
                      )
                    }
                    disabled={quantity >= stock}
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              className="product-details-add-button"
              onClick={handleAddToCart}
              disabled={stock <= 0}
            >
              <ShoppingBag size={18} />

              {stock > 0 ? "Add to Bag" : "Out of Stock"}
            </button>

            <button
              type="button"
              onClick={handleWishlist}
              disabled={wishlistLoading}
              aria-label={
                isWishlisted
                  ? "Remove from wishlist"
                  : "Add to wishlist"
              }
              aria-pressed={isWishlisted}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "9px",
                width: "100%",
                marginTop: "12px",
                padding: "13px 20px",
                border: "1px solid #d8d8d8",
                borderRadius: "6px",
                background: "#fff",
                color: isWishlisted ? "#e63946" : "#333",
                fontSize: "15px",
                fontWeight: "600",
                cursor: wishlistLoading ? "not-allowed" : "pointer",
                opacity: wishlistLoading ? 0.6 : 1,
              }}
            >
              <Heart
                size={19}
                fill={isWishlisted ? "currentColor" : "none"}
              />

              {wishlistLoading
                ? "Please wait..."
                : isWishlisted
                  ? "Remove from Wishlist"
                  : "Add to Wishlist"}
            </button>

            <div className="product-details-policies">
              <p>✓ Secure checkout</p>
              <p>✓ Quality products</p>
              <p>✓ Customer support</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;

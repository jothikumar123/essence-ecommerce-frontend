
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ImagePlus, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";

import api, { getProductById } from "../services/productService";
import {
    getBrands,
    getCategories,
} from "../services/sellerService";

import "./SellerAddProduct.css";

function SellerEditProduct() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [brands, setBrands] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        name: "",
        description: "",
        brandId: "",
        categoryId: "",
        price: "",
        mrp: "",
        stockQuantity: "",
        thumbnailUrl: "",
        imageUrls: [],
    });

    useEffect(() => {
        const loadProduct = async () => {
            try {
                setLoading(true);

                const [product, brandData, categoryData] = await Promise.all([
                    getProductById(id),
                    getBrands(),
                    getCategories(),
                ]);

                setBrands(Array.isArray(brandData) ? brandData : []);
                setCategories(Array.isArray(categoryData) ? categoryData : []);

                setForm({
                    name: product.name || "",
                    description: product.description || "",
                    brandId: product.brandId?.toString() || "",
                    categoryId: product.categoryId?.toString() || "",
                    price: product.price ?? "",
                    mrp: product.mrp ?? "",
                    stockQuantity: product.stockQuantity ?? 0,
                    thumbnailUrl: product.thumbnailUrl || "",
                    imageUrls: (product.images || [])
                        .map((image) => image.imageUrl)
                        .filter((url) => url && url !== product.thumbnailUrl),
                });
            } catch (error) {
                console.error("Load product error:", error);
                toast.error("Unable to load product details.");
            } finally {
                setLoading(false);
            }
        };

        loadProduct();
    }, [id]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleImageChange = (index, value) => {
        setForm((previous) => {
            const imageUrls = [...previous.imageUrls];
            imageUrls[index] = value;

            return { ...previous, imageUrls };
        });
    };

    const addImageField = () => {
        if (form.imageUrls.length >= 4) {
            toast.info("You can add up to four additional images.");
            return;
        }

        setForm((previous) => ({
            ...previous,
            imageUrls: [...previous.imageUrls, ""],
        }));
    };

    const removeImageField = (index) => {
        setForm((previous) => ({
            ...previous,
            imageUrls: previous.imageUrls.filter((_, i) => i !== index),
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (Number(form.mrp || form.price) < Number(form.price)) {
            toast.error("MRP cannot be less than selling price.");
            return;
        }

        if (Number(form.stockQuantity) < 0) {
            toast.error("Stock cannot be negative.");
            return;
        }

        if (!form.thumbnailUrl.trim()) {
            toast.error("Please enter the main product image URL.");
            return;
        }

        const email = localStorage.getItem("userEmail");

        if (!email) {
            toast.error("Please login first.");
            return;
        }

        const productData = {
            name: form.name.trim(),
            description: form.description.trim(),
            brandId: Number(form.brandId),
            categoryId: Number(form.categoryId),
            price: Number(form.price),
            mrp: Number(form.mrp || form.price),
            stockQuantity: Number(form.stockQuantity),
            thumbnailUrl: form.thumbnailUrl.trim(),
            imageUrls: form.imageUrls
                .map((url) => url.trim())
                .filter(Boolean),
        };

        try {
            setSaving(true);

            await api.put(`/products/${id}`, productData, {
                params: { email },
            });

            toast.success("Product updated successfully!");
            navigate("/seller/dashboard");
        } catch (error) {
            console.error("Update product error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to update product."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <main className="seller-add-page">
                <div className="seller-add-container">
                    Loading product details...
                </div>
            </main>
        );
    }

    return (
        <main className="seller-add-page">
            <div className="seller-add-container">
                <Link to="/seller/dashboard" className="seller-back-link">
                    <ArrowLeft size={17} />
                    Back to My Products
                </Link>

                <div className="seller-add-heading">
                    <p>ESSENCE SELLER CENTRE</p>
                    <h1>Edit Product</h1>
                    <span>Update your product information.</span>
                </div>

                <form onSubmit={handleSubmit} className="seller-add-form">
                    <section className="seller-form-section">
                        <h2>Basic Information</h2>

                        <div className="seller-form-grid">
                            <div className="seller-field full-width">
                                <label>Product Name *</label>
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    maxLength={150}
                                />
                            </div>

                            <div className="seller-field full-width">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    rows={5}
                                />
                            </div>

                            <div className="seller-field">
                                <label>Brand *</label>
                                <select
                                    name="brandId"
                                    value={form.brandId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Brand</option>
                                    {brands.map((brand) => (
                                        <option key={brand.id} value={brand.id}>
                                            {brand.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="seller-field">
                                <label>Category *</label>
                                <select
                                    name="categoryId"
                                    value={form.categoryId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Category</option>
                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </section>

                    <section className="seller-form-section">
                        <h2>Pricing & Inventory</h2>

                        <div className="seller-form-grid">
                            <div className="seller-field">
                                <label>Selling Price (₹) *</label>
                                <input
                                    type="number"
                                    name="price"
                                    value={form.price}
                                    onChange={handleChange}
                                    min="0.01"
                                    step="0.01"
                                    required
                                />
                            </div>

                            <div className="seller-field">
                                <label>MRP (₹)</label>
                                <input
                                    type="number"
                                    name="mrp"
                                    value={form.mrp}
                                    onChange={handleChange}
                                    min="0.01"
                                    step="0.01"
                                />
                            </div>

                            <div className="seller-field">
                                <label>Available Stock *</label>
                                <input
                                    type="number"
                                    name="stockQuantity"
                                    value={form.stockQuantity}
                                    onChange={handleChange}
                                    min="0"
                                    step="1"
                                    required
                                />
                            </div>
                        </div>
                    </section>

                    <section className="seller-form-section">
                        <h2>Product Images</h2>

                        <div className="seller-field">
                            <label>Main Product Image URL *</label>
                            <input
                                type="url"
                                name="thumbnailUrl"
                                value={form.thumbnailUrl}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {form.thumbnailUrl && (
                            <div className="seller-image-preview">
                                <img
                                    src={form.thumbnailUrl}
                                    alt="Main product"
                                />
                            </div>
                        )}

                        <div className="seller-extra-images-heading">
                            <label>Additional Image URLs</label>
                            <button
                                type="button"
                                onClick={addImageField}
                                disabled={form.imageUrls.length >= 4}
                            >
                                <Plus size={15} />
                                Add Image
                            </button>
                        </div>

                        {form.imageUrls.map((url, index) => (
                            <div className="seller-image-input-row" key={index}>
                                <ImagePlus size={18} />

                                <input
                                    type="url"
                                    value={url}
                                    onChange={(event) =>
                                        handleImageChange(index, event.target.value)
                                    }
                                    placeholder={`Additional image URL ${index + 1}`}
                                />

                                <button
                                    type="button"
                                    onClick={() => removeImageField(index)}
                                    aria-label="Remove image"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>
                        ))}
                    </section>

                    <div className="seller-form-actions">
                        <button
                            type="button"
                            className="seller-cancel-button"
                            onClick={() => navigate("/seller/dashboard")}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="seller-submit-button"
                            disabled={saving}
                        >
                            {saving ? "Updating..." : "Update Product"}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}

export default SellerEditProduct;

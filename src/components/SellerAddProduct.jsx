
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ImagePlus, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";

import {
    getBrands,
    getCategories,
    createSellerProduct,
} from "../services/sellerService";

import "./SellerAddProduct.css";

function SellerAddProduct() {
    const navigate = useNavigate();

    const [brands, setBrands] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingOptions, setLoadingOptions] = useState(true);

    const [form, setForm] = useState({
        name: "",
        description: "",
        brandId: "",
        categoryId: "",
        price: "",
        mrp: "",
        stockQuantity: "",
        thumbnailUrl: "",
        imageUrls: ["", "", ""],
    });

    useEffect(() => {
        const loadOptions = async () => {
            try {
                const [brandData, categoryData] = await Promise.all([
                    getBrands(),
                    getCategories(),
                ]);

                setBrands(Array.isArray(brandData) ? brandData : []);
                setCategories(Array.isArray(categoryData) ? categoryData : []);
            } catch (error) {
                console.error("Dropdown loading error:", error);
                toast.error("Unable to load brands and categories.");
            } finally {
                setLoadingOptions(false);
            }
        };

        loadOptions();
    }, []);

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

        const imageUrls = form.imageUrls
            .map((url) => url.trim())
            .filter(Boolean);

        const productData = {
            name: form.name.trim(),
            description: form.description.trim(),
            brandId: Number(form.brandId),
            categoryId: Number(form.categoryId),
            price: Number(form.price),
            mrp: Number(form.mrp || form.price),
            stockQuantity: Number(form.stockQuantity),
            thumbnailUrl: form.thumbnailUrl.trim(),
            imageUrls,
        };

        try {
            setLoading(true);

            await createSellerProduct(productData);

            toast.success("Product added successfully!");
            navigate("/seller/dashboard");
        } catch (error) {
            console.error("Create product error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to create product."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="seller-add-page">
            <div className="seller-add-container">
                <Link to="/seller/dashboard" className="seller-back-link">
                    <ArrowLeft size={17} />
                    Back to My Products
                </Link>

                <div className="seller-add-heading">
                    <p>ESSENCE SELLER CENTRE</p>
                    <h1>Add New Product</h1>
                    <span>Enter your product details below.</span>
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
                                    placeholder="Enter product name"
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
                                    placeholder="Describe your product"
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
                                    disabled={loadingOptions}
                                >
                                    <option value="">
                                        {loadingOptions
                                            ? "Loading brands..."
                                            : "Select Brand"}
                                    </option>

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
                                    disabled={loadingOptions}
                                >
                                    <option value="">
                                        {loadingOptions
                                            ? "Loading categories..."
                                            : "Select Category"}
                                    </option>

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
                                    placeholder="15999"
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
                                    placeholder="19999"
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
                                    placeholder="10"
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
                                placeholder="https://example.com/product.jpg"
                                required
                            />
                            <small>
                                This image will be used as the product thumbnail.
                            </small>
                        </div>

                        {form.thumbnailUrl && (
                            <div className="seller-image-preview">
                                <img
                                    src={form.thumbnailUrl}
                                    alt="Main product preview"
                                    onError={(event) => {
                                        event.currentTarget.style.display = "none";
                                    }}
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
                                    aria-label="Remove image field"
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
                            disabled={loading || loadingOptions}
                        >
                            {loading ? "Saving Product..." : "Save Product"}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}

export default SellerAddProduct;

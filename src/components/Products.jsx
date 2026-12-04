
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, Star, ArrowRight } from "lucide-react";
import { getProducts } from "../services/productService";
import "./Products.css";

const PAGE_SIZE = 12;

function Products() {
    const [products, setProducts] = useState([]);
    const [keyword, setKeyword] = useState("");
    const [search, setSearch] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [brandId, setBrandId] = useState("");
    const [sortBy, setSortBy] = useState("newest");
    const [page, setPage] = useState(0);

    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch products whenever filters, search, or page changes
    useEffect(() => {
        let active = true;

        async function loadProducts() {
            try {
                setLoading(true);
                setError("");

                const result = await getProducts({
                    page,
                    size: PAGE_SIZE,
                    categoryId: categoryId || undefined,
                    brandId: brandId || undefined,
                    keyword: search.trim() || undefined,
                    sortBy,
                });

                if (!active) return;

                setProducts(result?.content ?? []);
                setTotalPages(result?.totalPages ?? 0);
                setTotalElements(result?.totalElements ?? 0);
            } catch (err) {
                console.error("Products loading error:", err);

                if (active) {
                    setError("Could not load products. Please try again.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadProducts();

        return () => {
            active = false;
        };
    }, [page, categoryId, brandId, search, sortBy]);

    // Get filter options from the products currently returned
    const categories = useMemo(() => {
        const values = new Map();

        products.forEach((product) => {
            if (product.categoryId && product.categoryName) {
                values.set(product.categoryId, product.categoryName);
            }
        });

        return Array.from(values, ([id, name]) => ({ id, name }));
    }, [products]);

    const brands = useMemo(() => {
        const values = new Map();

        products.forEach((product) => {
            if (product.brandId && product.brandName) {
                values.set(product.brandId, product.brandName);
            }
        });

        return Array.from(values, ([id, name]) => ({ id, name }));
    }, [products]);

    function handleSearch(event) {
        event.preventDefault();
        setPage(0);
        setSearch(keyword);
    }

    function handleCategoryChange(event) {
        setCategoryId(event.target.value);
        setPage(0);
    }

    function handleBrandChange(event) {
        setBrandId(event.target.value);
        setPage(0);
    }

    function handleSortChange(event) {
        setSortBy(event.target.value);
        setPage(0);
    }

    function getImage(product) {
        if (product.thumbnailUrl) {
            return product.thumbnailUrl;
        }

        const primary = product.images?.find(
            (image) => image.primaryImage
        );

        return (
            primary?.imageUrl ||
            product.images?.[0]?.imageUrl ||
            ""
        );
    }

    function formatPrice(price) {
        return Number(price ?? 0).toLocaleString("en-IN");
    }

    return (
        <main className="products-page">
            <section className="products-page-header">
                <div className="container">
                    <p className="products-eyebrow">THE ESSENCE COLLECTION</p>

                    <h1>
                        Find your <span>everyday essential.</span>
                    </h1>

                    <p className="products-intro">
                        Thoughtfully selected pieces for your everyday life.
                    </p>
                </div>
            </section>

            <section className="products-page-content">
                <div className="container">
                    <div className="products-page-toolbar">
                        <form
                            className="products-search"
                            onSubmit={handleSearch}
                        >
                            <Search size={18} />

                            <input
                                type="search"
                                placeholder="Search products..."
                                value={keyword}
                                onChange={(event) =>
                                    setKeyword(event.target.value)
                                }
                            />

                            <button type="submit">Search</button>
                        </form>

                        <div className="products-filter-controls">
                            <div className="products-select">
                                <SlidersHorizontal size={16} />

                                <select
                                    value={categoryId}
                                    onChange={handleCategoryChange}
                                    aria-label="Filter by category"
                                >
                                    <option value="">All categories</option>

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

                            <select
                                value={brandId}
                                onChange={handleBrandChange}
                                aria-label="Filter by brand"
                            >
                                <option value="">All brands</option>

                                {brands.map((brand) => (
                                    <option key={brand.id} value={brand.id}>
                                        {brand.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={sortBy}
                                onChange={handleSortChange}
                                aria-label="Sort products"
                            >
                                <option value="newest">Newest</option>
                                <option value="price_asc">
                                    Price: Low to High
                                </option>
                                <option value="price_desc">
                                    Price: High to Low
                                </option>
                                <option value="name_asc">Name: A to Z</option>
                                <option value="name_desc">Name: Z to A</option>
                            </select>
                        </div>
                    </div>

                    <div className="products-results-info">
                        <p>
                            {loading
                                ? "Loading products..."
                                : `${totalElements} products found`}
                        </p>
                    </div>

                    {loading && (
                        <div className="products-page-message">
                            Loading your collection...
                        </div>
                    )}

                    {!loading && error && (
                        <div className="products-page-message products-error">
                            {error}
                        </div>
                    )}

                    {!loading && !error && products.length === 0 && (
                        <div className="products-page-message">
                            <h2>No products found</h2>
                            <p>Try changing your search or filters.</p>

                            <button
                                className="products-reset-button"
                                onClick={() => {
                                    setKeyword("");
                                    setSearch("");
                                    setCategoryId("");
                                    setBrandId("");
                                    setSortBy("newest");
                                    setPage(0);
                                }}
                            >
                                Clear filters
                            </button>
                        </div>
                    )}

                    {!loading && !error && products.length > 0 && (
                        <div className="products-page-grid">
                            {products.map((product) => {
                                const image = getImage(product);

                                return (
                                    <article
                                        className="products-page-card"
                                        key={product.id}
                                    >
                                        <Link
                                            to={`/products/${product.id}`}
                                            className="products-page-image"
                                        >
                                            {image ? (
                                                <img
                                                    src={image}
                                                    alt={product.name}
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="products-no-image">
                                                    Image coming soon
                                                </div>
                                            )}
                                        </Link>

                                        <div className="products-page-card-info">
                                            <p className="products-page-category">
                                                {product.categoryName || "Collection"}
                                            </p>

                                            <div className="products-page-title-row">
                                                <Link
                                                    to={`/products/${product.id}`}
                                                    className="products-page-title"
                                                >
                                                    {product.name}
                                                </Link>

                                                <span className="products-page-price">
                                                    ₹{formatPrice(product.price)}
                                                </span>
                                            </div>

                                            <div className="products-page-rating">
                                                <Star
                                                    size={13}
                                                    fill="currentColor"
                                                />

                                                <span>
                                                    {Number(
                                                        product.averageRating ?? 0
                                                    ).toFixed(1)}
                                                </span>

                                                <span>
                                                    ({product.totalReviews ?? 0})
                                                </span>
                                            </div>

                                            <Link
                                                to={`/products/${product.id}`}
                                                className="products-page-view-link"
                                            >
                                                View product
                                                <ArrowRight size={15} />
                                            </Link>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    {!loading && totalPages > 1 && (
                        <div className="products-pagination">
                            <button
                                disabled={page === 0}
                                onClick={() => setPage((current) => current - 1)}
                            >
                                Previous
                            </button>

                            <span>
                                Page {page + 1} of {totalPages}
                            </span>

                            <button
                                disabled={page + 1 >= totalPages}
                                onClick={() => setPage((current) => current + 1)}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}

export default Products;

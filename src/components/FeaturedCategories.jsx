
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import "./FeaturedCategories.css";

const categories = [
    {
        id: 1,
        name: "Home & Living",
        description: "Make space for better living.",
        count: "Explore home essentials",
        image:
            "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85",
        className: "category-card-large",
    },
    {
        id: 2,
        name: "Fashion",
        description: "Everyday, elevated.",
        count: "Explore the edit",
        image:
            "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",
        className: "",
    },
    {
        id: 3,
        name: "Tech & Gadgets",
        description: "Smart things, simply.",
        count: "Discover technology",
        image:
            "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=85",
        className: "",
    },
    {
        id: 4,
        name: "Everyday Essentials",
        description: "The little things matter.",
        count: "Find your essentials",
        image:
            "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85",
        className: "",
    },
];

function FeaturedCategories() {
    return (
        <section className="featured-categories section" id="categories">
            <div className="container">
                <div className="categories-heading">
                    <div>
                        <p className="categories-eyebrow">
                            FIND YOUR NEXT FAVOURITE
                        </p>

                        <h2 className="section-heading">
                            Shop by <span>category.</span>
                        </h2>
                    </div>

                    <Link to="/products" className="categories-view-all">
                        View all categories
                        <ArrowUpRight size={17} />
                    </Link>
                </div>

                <div className="categories-grid">
                    {categories.map((category, index) => (
                        <Link
                            to={`/products?category=${encodeURIComponent(category.name)}`}
                            className={`category-card ${category.className}`}
                            key={category.id}
                        >
                            <div className="category-image-wrap">
                                <img
                                    src={category.image}
                                    alt={category.name}
                                    className="category-image"
                                    loading="lazy"
                                />

                                <div className="category-image-shade" />

                                <span className="category-number">
                                    0{index + 1}
                                </span>

                                <span className="category-arrow">
                                    <ArrowUpRight size={20} />
                                </span>
                            </div>

                            <div className="category-info">
                                <div>
                                    <h3>{category.name}</h3>
                                    <p>{category.description}</p>
                                </div>

                                <span className="category-count">
                                    {category.count}
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default FeaturedCategories;

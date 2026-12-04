
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import "./Hero.css";

function Hero() {
    return (
        <section className="hero">
            <div className="hero-container container">
                <div className="hero-content">
                    <div className="hero-eyebrow">
                        <span className="hero-eyebrow-line" />
                        THE EVERYDAY EDIT
                    </div>

                    <h1 className="hero-title">
                        Find your
                        <br />
                        <span>everyday</span>
                        <br />
                        extraordinary.
                    </h1>

                    <p className="hero-description">
                        Thoughtfully selected essentials, timeless design,
                        and little things that make everyday living better.
                    </p>

                    <div className="hero-actions">
                        <Link to="/products" className="hero-primary-btn">
                            Shop New Arrivals
                            <ArrowUpRight size={18} />
                        </Link>

                        <a href="#categories" className="hero-secondary-link">
                            Explore collections
                            <ArrowRight size={16} />
                        </a>
                    </div>

                    <div className="hero-bottom-note">
                        <span className="hero-bottom-dot" />
                        Curated for your everyday
                    </div>
                </div>

                <div className="hero-visual">
                    <div className="hero-image-frame">
                        <img
                            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85"
                            alt="Curated lifestyle and fashion collection"
                            className="hero-image"
                        />

                        <div className="hero-image-overlay" />

                        <div className="hero-image-caption">
                            <span>01 / THE COLLECTION</span>
                            <span>Everyday essentials</span>
                        </div>
                    </div>

                    <div className="hero-floating-card">
                        <div className="hero-floating-icon">
                            <ArrowUpRight size={17} />
                        </div>

                        <div>
                            <p className="hero-floating-label">A little more intentional</p>
                            <p className="hero-floating-title">
                                Pieces worth keeping.
                            </p>
                        </div>
                    </div>

                    <div className="hero-vertical-text">
                        GOOD DESIGN. EVERYDAY.
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Hero;

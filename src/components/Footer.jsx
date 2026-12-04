
import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
    return (
        <footer className="footer" id="top">
            <div className="container">
                <div className="footer-main">
                    <div className="footer-brand">
                        <Link to="/" className="footer-logo">
                            ESSENCE
                        </Link>

                        <p>
                            Thoughtfully chosen essentials
                            <br />
                            for your everyday life.
                        </p>

                        <div className="footer-socials">
                            <a
                                href="https://www.instagram.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram"
                                className="social-icon"
                            >
                                ◎
                            </a>

                            <a
                                href="https://www.facebook.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Facebook"
                                className="facebook-icon"
                            >
                                f
                            </a>
                        </div>
                    </div>

                    <div className="footer-links">
                        <div className="footer-column">
                            <h3>Explore</h3>
                            <Link to="/">Home</Link>
                            <Link to="/products">Shop</Link>
                            <Link to="/products">Collections</Link>
                        </div>

                        <div className="footer-column">
                            <h3>Help</h3>
                            <a href="#shipping">Shipping</a>
                            <a href="#returns">Returns</a>
                            <a href="#contact">Contact Us</a>
                        </div>

                        <div className="footer-column">
                            <h3>Discover</h3>
                            <a href="#about">Our Story</a>
                            <a href="#privacy">Privacy Policy</a>
                            <a href="#terms">Terms & Conditions</a>
                        </div>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>
                        © {new Date().getFullYear()} ESSENCE. All rights reserved.
                    </p>

                    <a href="#top" className="back-to-top">
                        Back to top <span>↗</span>
                    </a>
                </div>
            </div>
        </footer>
    );
}

export default Footer;

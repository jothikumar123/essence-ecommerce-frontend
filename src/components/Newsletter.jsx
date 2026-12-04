
import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import { toast } from "react-toastify";
import "./Newsletter.css";

function Newsletter() {
    const [email, setEmail] = useState("");

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!email.trim()) {
            toast.error("Please enter your email address.");
            return;
        }

        toast.success("Thank you for joining our newsletter!");
        setEmail("");
    };

    return (
        <section className="newsletter">
            <div className="container newsletter-content">
                <p className="newsletter-label">STAY IN THE LOOP</p>

                <h2>
                    A little something
                    <br />
                    <span>worth opening.</span>
                </h2>

                <p className="newsletter-description">
                    Get updates on new arrivals, thoughtful collections,
                    and special offers.
                </p>

                <form className="newsletter-form" onSubmit={handleSubmit}>
                    <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="Enter your email address"
                        aria-label="Email address"
                        required
                    />

                    <button type="submit" aria-label="Subscribe to newsletter">
                        <ArrowRight size={20} />
                    </button>
                </form>

                <p className="newsletter-note">
                    By subscribing, you agree to receive our emails.
                </p>
            </div>
        </section>
    );
}

export default Newsletter;

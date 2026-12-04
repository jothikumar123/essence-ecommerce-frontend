
import React from "react";
import { Truck, ShieldCheck, RotateCcw, Headphones } from "lucide-react";
import "./BrandPromise.css";

const promises = [
    {
        icon: Truck,
        title: "Free Shipping",
        description: "On orders above ₹999",
    },
    {
        icon: ShieldCheck,
        title: "Secure Payments",
        description: "Your payments are protected",
    },
    {
        icon: RotateCcw,
        title: "Easy Returns",
        description: "Simple and hassle-free returns",
    },
    {
        icon: Headphones,
        title: "Customer Support",
        description: "We're here to help you",
    },
];

function BrandPromise() {
    return (
        <section className="brand-promise">
            <div className="container brand-promise-grid">
                {promises.map((promise) => {
                    const Icon = promise.icon;

                    return (
                        <div className="promise-item" key={promise.title}>
                            <div className="promise-icon">
                                <Icon size={25} strokeWidth={1.5} />
                            </div>

                            <div className="promise-content">
                                <h3>{promise.title}</h3>
                                <p>{promise.description}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

export default BrandPromise;

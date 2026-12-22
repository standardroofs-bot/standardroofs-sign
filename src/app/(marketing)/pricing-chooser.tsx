"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { StaggerContainer, StaggerItem, TiltCard } from "./motion-primitives";

type Plan = {
  name: string;
  qty: string;
  monthly: string;
  yearly: string;
  suffix: string;
  detail: string;
  features: string[];
  featured?: boolean;
  badge?: string;
};

export function PricingChooser({ plans }: { plans: Plan[] }) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  return (
    <div className="site-container pricing-area">
      <div className="billing-note">
        <div className="billing-switch" role="group" aria-label="Billing period">
          <button
            type="button"
            aria-pressed={billing === "monthly"}
            onClick={() => setBilling("monthly")}
          >
            Monthly
          </button>
          <button
            type="button"
            aria-pressed={billing === "yearly"}
            onClick={() => setBilling("yearly")}
          >
            Yearly
          </button>
        </div>
        <small>Standard yearly billing is ₹18,000, paid annually.</small>
      </div>

      <StaggerContainer className="plan-grid" stagger={0.07}>
        {plans.map((p) => {
          const yearly = billing === "yearly";
          const price = yearly ? p.yearly : p.monthly;
          const contact = price === "Contact" || price === "Custom";
          return (
            <StaggerItem key={p.name}>
              <TiltCard
                maxTilt={4.5}
                glowColor={
                  p.featured
                    ? "rgba(96, 165, 250, 0.24)"
                    : "rgba(37, 99, 235, 0.1)"
                }
              >
                <article className={`plan-card h-full ${p.featured ? "plan-featured" : ""}`}>
                  <div className="plan-top">
                    <div>
                      <h2>{p.name}</h2>
                      <p>{p.qty}</p>
                    </div>
                    {p.featured && <span className="popular-badge">Most Popular</span>}
                    {p.badge && <span className="popular-badge">{p.badge}</span>}
                  </div>
                  <p className="plan-detail">{p.detail}</p>
                  <div className="price-line">
                    <strong>{price}</strong>
                    <span>
                      {contact
                        ? "/ Custom"
                        : p.name === "Personal Free"
                          ? "/ Free"
                          : yearly
                            ? "/ year"
                            : p.suffix}
                    </span>
                  </div>
                  <div className="yearly-price">
                    {p.name === "Standard"
                      ? yearly
                        ? "Billed once per year"
                        : "Or ₹18,000 billed yearly"
                      : p.name === "Personal Free"
                        ? "No payment details needed"
                        : "Talk with our team"}
                  </div>
                  <Link
                    className={`button ${p.featured ? "button-primary" : "button-secondary"}`}
                    href={contact ? "/contact" : "/signup"}
                  >
                    {p.name === "Personal Free"
                      ? "Start free"
                      : contact
                        ? "Contact sales"
                        : "Choose Standard"}
                    <ArrowRight size={15} />
                  </Link>
                  <ul>
                    {p.features.map((f) => (
                      <li key={f}>
                        <Check size={15} />
                        {f}
                      </li>
                    ))}
                  </ul>
                </article>
              </TiltCard>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </div>
  );
}

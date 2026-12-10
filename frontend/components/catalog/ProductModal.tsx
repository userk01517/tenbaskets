"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Product } from "@/types/catalog";
import { X } from "lucide-react";
import { useState, useEffect } from "react";
import CustomCakeOptions from "./CustomCakeOptions";

const P = {
  card:    "#2D0C19",
  borderL: "#4B1A2F",
  borderM: "#64263E",
  muted:   "#C59BA8",
  head:    "#FFF6F8",
  rose:    "#D15A7B",
  gold:    "#B9653F",
  cream:   "#FFF6F8",
  bg:      "#4B1A2F",
};

interface ProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductModal({ product, isOpen, onClose }: ProductModalProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  
  // Reset imageLoaded when product changes
  useEffect(() => {
    setImageLoaded(false);
  }, [product?.id]);
  
  if (!product) return null;

  const hasDiscount = product.discount_price !== null && parseFloat(product.discount_price) < parseFloat(product.price);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50"
            style={{ background: "rgba(18, 4, 10, 0.75)", backdropFilter: "blur(4px)" }}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-3xl pointer-events-auto"
              style={{ background: P.card, border: `2px solid ${P.borderL}` }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-10 p-2 rounded-full transition-colors"
                style={{ background: "rgba(75, 26, 47, 0.95)", color: P.head }}
                aria-label="Close"
              >
                <X size={24} strokeWidth={2} />
              </button>

              {/* Content */}
              <div className="overflow-y-auto max-h-[90vh]">
                <div className="grid md:grid-cols-2 gap-8 p-8">
                  {/* Left: Image */}
                  <div className="relative aspect-square rounded-2xl overflow-hidden" style={{ background: P.bg }}>
                    {product.image ? (
                      <>
                        {!imageLoaded && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin" 
                              style={{ borderColor: `${P.gold} transparent ${P.gold} ${P.gold}` }} />
                          </div>
                        )}
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, 50vw"
                          priority={true}
                          quality={90}
                          loading="eager"
                          onLoadingComplete={() => setImageLoaded(true)}
                          style={{ opacity: imageLoaded ? 1 : 0, transition: 'opacity 0.2s ease-in-out' }}
                        />
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-9xl">🧁</div>
                    )}
                    {hasDiscount && (
                      <span
                        className="absolute top-4 left-4 text-sm font-bold px-3 py-1 rounded-full"
                        style={{ background: P.gold, color: P.cream }}
                      >
                        -{Math.round(((parseFloat(product.price) - parseFloat(product.discount_price!)) / parseFloat(product.price)) * 100)}% OFF
                      </span>
                    )}
                    {!product.in_stock && (
                      <div
                        className="absolute inset-0 flex items-center justify-center"
                        style={{ background: "rgba(26, 7, 16, 0.85)" }}
                      >
                        <span
                          className="text-base font-semibold px-4 py-2 rounded-full"
                          style={{ background: P.gold, color: P.cream }}
                        >
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Right: Details */}
                  <div className="flex flex-col">
                    <h2 className="text-3xl font-semibold mb-4" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
                      {product.name}
                    </h2>

                    {product.description && (
                      <div className="mb-6">
                        {product.description.split('\n').map((line, idx) => (
                          <p 
                            key={idx} 
                            className={`text-base leading-relaxed ${idx > 0 ? 'mt-3' : ''}`}
                            style={{ 
                              color: P.muted,
                              fontWeight: 400,
                              fontFamily: "var(--font-body)"
                            }}
                          >
                            {line}
                          </p>
                        ))}
                      </div>
                    )}

                    {/* Price */}
                    <div className="flex items-baseline gap-3 mb-6">
                      <span className="text-3xl font-bold" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
                        Rs. {parseFloat(product.final_price).toLocaleString()}
                      </span>
                      {hasDiscount && (
                        <span className="text-xl line-through" style={{ color: P.muted, fontFamily: "var(--font-body)" }}>
                          Rs. {parseFloat(product.price).toLocaleString()}
                        </span>
                      )}
                    </div>

                    {/* Custom Cake Options */}
                    {product.is_customizable && (
                      <CustomCakeOptions productName={product.name} />
                    )}

                    {/* Add to Cart Button */}
                    <button
                      disabled={!product.in_stock}
                      className="w-full py-3 px-6 rounded-xl font-semibold text-base transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                      style={{
                        background: product.in_stock ? P.gold : P.borderM,
                        color: P.cream,
                        fontFamily: "var(--font-body)"
                      }}
                    >
                      {product.in_stock ? "Add to Cart" : "Out of Stock"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

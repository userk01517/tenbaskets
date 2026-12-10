"use client";

import { useState } from "react";

const P = {
  card: "#2D0C19",
  borderL: "#4B1A2F",
  borderM: "#64263E",
  muted: "#C59BA8",
  head: "#FFF6F8",
  rose: "#D15A7B",
  gold: "#B9653F",
  cream: "#FFF6F8",
  bg: "#4B1A2F",
};

interface CustomCakeOptionsProps {
  productName: string;
  onCustomizationChange?: (customization: any) => void;
}

export default function CustomCakeOptions({ productName, onCustomizationChange }: CustomCakeOptionsProps) {
  const [sugarLevel, setSugarLevel] = useState("Regular");
  const [size, setSize] = useState("Medium");
  const [message, setMessage] = useState("");
  const [allergies, setAllergies] = useState({
    nuts: false,
    milk: false,
    eggs: false,
    wheat: false,
  });

  // Chocolate Cake specific options
  const [chocolateType, setChocolateType] = useState("Milk chocolate");
  const [frosting, setFrosting] = useState("Chocolate cream");
  const [topping, setTopping] = useState("Chocolate chips");

  // Carrot Cake specific options
  const [addIns, setAddIns] = useState("Walnuts");
  const [carrotFrosting, setCarrotFrosting] = useState("Cream cheese");
  const [spiceLevel, setSpiceLevel] = useState("Regular");

  // Cheesecake specific options
  const [flavor, setFlavor] = useState("Classic");
  const [base, setBase] = useState("Biscuit base");
  const [cheesecakeTopping, setCheesecakeTopping] = useState("Fruit sauce");

  const renderProductSpecificOptions = () => {
    if (productName === "Chocolate Cake") {
      return (
        <>
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
              Chocolate type
            </label>
            <div className="flex flex-wrap gap-2">
              {["Milk chocolate", "Dark chocolate"].map((option) => (
                <button
                  key={option}
                  onClick={() => setChocolateType(option)}
                  className="px-4 py-2 text-sm rounded-lg transition-all"
                  style={{
                    background: chocolateType === option ? P.gold : P.card,
                    color: chocolateType === option ? P.cream : P.head,
                    border: `1px solid ${chocolateType === option ? P.gold : P.borderM}`,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
              Frosting
            </label>
            <div className="flex flex-wrap gap-2">
              {["Chocolate cream", "Whipped cream"].map((option) => (
                <button
                  key={option}
                  onClick={() => setFrosting(option)}
                  className="px-4 py-2 text-sm rounded-lg transition-all"
                  style={{
                    background: frosting === option ? P.gold : P.card,
                    color: frosting === option ? P.cream : P.head,
                    border: `1px solid ${frosting === option ? P.gold : P.borderM}`,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
              Topping
            </label>
            <div className="flex flex-wrap gap-2">
              {["Chocolate chips", "Nuts", "None"].map((option) => (
                <button
                  key={option}
                  onClick={() => setTopping(option)}
                  className="px-4 py-2 text-sm rounded-lg transition-all"
                  style={{
                    background: topping === option ? P.gold : P.card,
                    color: topping === option ? P.cream : P.head,
                    border: `1px solid ${topping === option ? P.gold : P.borderM}`,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </>
      );
    }

    if (productName === "Carrot Cake") {
      return (
        <>
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
              Add-ins
            </label>
            <div className="flex flex-wrap gap-2">
              {["Walnuts", "Raisins", "None"].map((option) => (
                <button
                  key={option}
                  onClick={() => setAddIns(option)}
                  className="px-4 py-2 text-sm rounded-lg transition-all"
                  style={{
                    background: addIns === option ? P.gold : P.card,
                    color: addIns === option ? P.cream : P.head,
                    border: `1px solid ${addIns === option ? P.gold : P.borderM}`,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
              Frosting
            </label>
            <div className="flex flex-wrap gap-2">
              {["Cream cheese", "No frosting"].map((option) => (
                <button
                  key={option}
                  onClick={() => setCarrotFrosting(option)}
                  className="px-4 py-2 text-sm rounded-lg transition-all"
                  style={{
                    background: carrotFrosting === option ? P.gold : P.card,
                    color: carrotFrosting === option ? P.cream : P.head,
                    border: `1px solid ${carrotFrosting === option ? P.gold : P.borderM}`,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
              Spice level
            </label>
            <div className="flex flex-wrap gap-2">
              {["Light", "Regular"].map((option) => (
                <button
                  key={option}
                  onClick={() => setSpiceLevel(option)}
                  className="px-4 py-2 text-sm rounded-lg transition-all"
                  style={{
                    background: spiceLevel === option ? P.gold : P.card,
                    color: spiceLevel === option ? P.cream : P.head,
                    border: `1px solid ${spiceLevel === option ? P.gold : P.borderM}`,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </>
      );
    }

    if (productName === "Cheesecake") {
      return (
        <>
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
              Flavor
            </label>
            <div className="flex flex-wrap gap-2">
              {["Classic", "Strawberry", "Chocolate"].map((option) => (
                <button
                  key={option}
                  onClick={() => setFlavor(option)}
                  className="px-4 py-2 text-sm rounded-lg transition-all"
                  style={{
                    background: flavor === option ? P.gold : P.card,
                    color: flavor === option ? P.cream : P.head,
                    border: `1px solid ${flavor === option ? P.gold : P.borderM}`,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
              Base
            </label>
            <div className="flex flex-wrap gap-2">
              {["Biscuit base", "Chocolate biscuit base"].map((option) => (
                <button
                  key={option}
                  onClick={() => setBase(option)}
                  className="px-4 py-2 text-sm rounded-lg transition-all"
                  style={{
                    background: base === option ? P.gold : P.card,
                    color: base === option ? P.cream : P.head,
                    border: `1px solid ${base === option ? P.gold : P.borderM}`,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
              Topping
            </label>
            <div className="flex flex-wrap gap-2">
              {["Fruit sauce", "Chocolate sauce", "None"].map((option) => (
                <button
                  key={option}
                  onClick={() => setCheesecakeTopping(option)}
                  className="px-4 py-2 text-sm rounded-lg transition-all"
                  style={{
                    background: cheesecakeTopping === option ? P.gold : P.card,
                    color: cheesecakeTopping === option ? P.cream : P.head,
                    border: `1px solid ${cheesecakeTopping === option ? P.gold : P.borderM}`,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </>
      );
    }

    return null;
  };

  return (
    <div className="space-y-6 mt-6 pt-6" style={{ borderTop: `2px solid ${P.borderL}` }}>
      <h3 className="text-xl font-bold" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
        Customize Your Cake
      </h3>

      {/* Common Options */}
      <div>
        <label className="block text-sm font-semibold mb-2" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
          Sugar level
        </label>
        <div className="flex flex-wrap gap-2">
          {["Less sweet", "Regular", "Extra sweet"].map((option) => (
            <button
              key={option}
              onClick={() => setSugarLevel(option)}
              className="px-4 py-2 text-sm rounded-lg transition-all"
              style={{
                background: sugarLevel === option ? P.gold : P.card,
                color: sugarLevel === option ? P.cream : P.head,
                border: `1px solid ${sugarLevel === option ? P.gold : P.borderM}`,
                fontFamily: "var(--font-body)",
              }}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold mb-2" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
          Size
        </label>
        <div className="flex flex-wrap gap-2">
          {["Small", "Medium", "Large"].map((option) => (
            <button
              key={option}
              onClick={() => setSize(option)}
              className="px-4 py-2 text-sm rounded-lg transition-all"
              style={{
                background: size === option ? P.gold : P.card,
                color: size === option ? P.cream : P.head,
                border: `1px solid ${size === option ? P.gold : P.borderM}`,
                fontFamily: "var(--font-body)",
              }}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Product-specific options */}
      {renderProductSpecificOptions()}

      {/* Message on cake */}
      <div>
        <label className="block text-sm font-semibold mb-2" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
          Message on cake <span style={{ color: P.muted, fontWeight: 400 }}>(optional)</span>
        </label>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="e.g., Happy Birthday!"
          className="w-full px-4 py-2 text-sm rounded-lg outline-none"
          style={{
            background: P.card,
            border: `1px solid ${P.borderM}`,
            color: P.head,
            fontFamily: "var(--font-body)",
          }}
          maxLength={50}
        />
        <p className="text-xs mt-1" style={{ color: P.muted, fontFamily: "var(--font-body)" }}>
          {message.length}/50 characters
        </p>
      </div>

      {/* Allergy note */}
      <div>
        <label className="block text-sm font-semibold mb-3" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
          Allergy note
        </label>
        <div className="space-y-2">
          {[
            { key: "nuts", label: "Contains nuts" },
            { key: "milk", label: "Contains milk" },
            { key: "eggs", label: "Contains eggs" },
            { key: "wheat", label: "Contains wheat" },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allergies[key as keyof typeof allergies]}
                onChange={(e) => setAllergies({ ...allergies, [key]: e.target.checked })}
                className="w-4 h-4 rounded cursor-pointer"
                style={{ accentColor: P.head }}
              />
              <span className="text-sm" style={{ color: P.head, fontFamily: "var(--font-body)" }}>
                {label}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

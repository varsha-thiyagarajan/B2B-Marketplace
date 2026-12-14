"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";

// Same font as the products page for a consistent look.
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export default function CartPage() {
  const router = useRouter();

  const [cart, setCart] = useState({
    items: [],
    totalItems: 0,
    totalQuantity: 0,
    totalAmount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const API_URL = "http://localhost:8080/api/v1/cart";

  // ==============================
  // BACK BUTTON
  // ==============================

  // Goes to the previous page; falls back to the products page
  // when the cart was opened directly (no history to go back to).
  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  // ==============================
  // FETCH CART
  // ==============================

  const fetchCart = async () => {
    try {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      if (!token || !storedUser) {
        router.push("/login");
        return;
      }

      const user = JSON.parse(storedUser);

      if (user.role !== "BUYER") {
        setError("Only buyers can access the shopping cart.");
        setLoading(false);
        return;
      }

      const response = await fetch(API_URL, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error("Your session is invalid or access is denied.");
      }

      if (!response.ok) {
        throw new Error("Unable to load your cart.");
      }

      const data = await response.json();
      setCart(data);
      setError("");
    } catch (err) {
      console.error("Cart error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // ==============================
  // UPDATE QUANTITY
  // ==============================

  const updateQuantity = async (productId, newQuantity) => {
    const item = cart.items.find((item) => item.productId === productId);

    if (!item) return;

    if (newQuantity < item.minimumOrderQuantity) {
      alert(`Minimum order quantity is ${item.minimumOrderQuantity}`);
      return;
    }

    setUpdatingId(productId);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/items/${productId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity: newQuantity }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to update quantity.");
      }

      await fetchCart();
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // ==============================
  // REMOVE ITEM
  // ==============================

  const removeItem = async (cartItemId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this product?"
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/${cartItemId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error("Unable to remove product.");
      }

      await fetchCart();
    } catch (err) {
      alert(err.message);
    }
  };

  // ==============================
  // CLEAR CART
  // ==============================

  const clearCart = async () => {
    if (!window.confirm("Do you want to clear your entire cart?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(API_URL, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error("Unable to clear cart.");
      }

      await fetchCart();
    } catch (err) {
      alert(err.message);
    }
  };

  // ==============================
  // LOADING
  // ==============================

  if (loading) {
    return (
      <main
        className={`${jakarta.className} flex min-h-screen items-center justify-center bg-slate-50 antialiased`}
      >
        <p className="text-lg font-bold text-slate-700">
          Loading your cart...
        </p>
      </main>
    );
  }

  // ==============================
  // PAGE UI
  // ==============================

  return (
    <main
      className={`${jakarta.className} min-h-screen bg-slate-50 text-slate-900 antialiased`}
    >
      {/* HEADER */}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div className="flex items-center gap-4">
            {/* BACK BUTTON */}
            <button
              onClick={handleBack}
              aria-label="Go back"
              className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5
                         text-sm font-bold text-slate-800 transition hover:bg-slate-100
                         focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M19 12H5" />
                <path d="M12 19l-7-7 7-7" />
              </svg>
              Back
            </button>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                My Shopping Cart
              </h1>

              <p className="mt-1 text-[15px] font-medium text-slate-600">
                Review and manage your selected products
              </p>
            </div>
          </div>

          <button
            onClick={() => router.push("/")}
            className="rounded-xl border border-slate-300 px-5 py-2.5
                       font-bold text-slate-800 hover:bg-slate-100"
          >
            Continue Shopping
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 font-semibold text-red-800">
            {error}

            <button
              onClick={() => {
                setLoading(true);
                fetchCart();
              }}
              className="ml-4 font-bold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {!error && cart.items.length === 0 ? (
          // EMPTY CART

          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mb-5 text-6xl">🛒</div>

            <h2 className="text-2xl font-extrabold text-slate-900">
              Your cart is empty
            </h2>

            <p className="mt-3 font-medium text-slate-600">
              You haven't added any products yet.
            </p>

            <button
              onClick={() => router.push("/")}
              className="mt-7 rounded-xl bg-blue-600 px-7 py-3
                         font-bold text-white hover:bg-blue-700"
            >
              Explore Products
            </button>
          </div>
        ) : !error ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* CART PRODUCTS */}

            <div className="space-y-5 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-slate-900">
                  Cart Items ({cart.totalItems})
                </h2>

                <button
                  onClick={clearCart}
                  className="text-sm font-bold text-red-700 hover:underline"
                >
                  Clear Cart
                </button>
              </div>

              {cart.items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col gap-5 sm:flex-row">
                    {/* PRODUCT IMAGE */}

                    <div className="h-36 w-full flex-shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-36">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="h-full w-full object-contain p-2"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            e.currentTarget.nextElementSibling.style.display =
                              "flex";
                          }}
                        />
                      ) : null}

                      <div
                        className="h-full w-full items-center justify-center px-2 text-center text-sm font-semibold text-slate-500"
                        style={{ display: item.imageUrl ? "none" : "flex" }}
                      >
                        No Image Available
                      </div>
                    </div>

                    {/* PRODUCT DETAILS */}

                    <div className="flex-1">
                      <h3 className="text-lg font-bold leading-snug text-slate-900">
                        {item.productName}
                      </h3>

                      <p className="mt-2 text-[15px] font-medium text-slate-600">
                        Price per unit: ₹{Number(item.price).toFixed(2)}
                      </p>

                      <p className="mt-1 text-[15px] font-medium text-slate-600">
                        Minimum order: {item.minimumOrderQuantity} units
                      </p>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                        {/* QUANTITY */}

                        <div>
                          <p className="mb-2 text-[13px] font-semibold text-slate-600">
                            Quantity
                          </p>

                          <div className="flex items-center overflow-hidden rounded-lg border border-slate-300">
                            <button
                              disabled={
                                updatingId === item.productId ||
                                item.quantity <= item.minimumOrderQuantity
                              }
                              onClick={() =>
                                updateQuantity(item.productId, item.quantity - 1)
                              }
                              className="px-3 py-2 text-lg font-bold hover:bg-slate-100 disabled:opacity-40"
                            >
                              −
                            </button>

                            <span className="bg-white px-4 py-2 font-extrabold text-slate-900">
                              {item.quantity}
                            </span>

                            <button
                              disabled={updatingId === item.productId}
                              onClick={() =>
                                updateQuantity(item.productId, item.quantity + 1)
                              }
                              className="px-3 py-2 text-lg font-bold hover:bg-slate-100 disabled:opacity-40"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* SUBTOTAL */}

                        <div className="text-right">
                          <p className="text-[13px] font-semibold text-slate-600">
                            Subtotal
                          </p>

                          <p className="mt-1 text-2xl font-extrabold text-slate-900">
                            ₹{Number(item.subtotal).toFixed(2)}
                          </p>
                        </div>
                      </div>

                      {/* REMOVE */}

                      <button
                        onClick={() => removeItem(item.cartItemId)}
                        className="mt-4 text-sm font-bold text-red-700 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* ORDER SUMMARY */}

            <div>
              <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-extrabold text-slate-900">
                  Order Summary
                </h2>

                <div className="mt-6 space-y-4">
                  <div className="flex justify-between font-medium text-slate-700">
                    <span>Different products</span>
                    <span className="font-bold text-slate-900">
                      {cart.totalItems}
                    </span>
                  </div>

                  <div className="flex justify-between font-medium text-slate-700">
                    <span>Total quantity</span>
                    <span className="font-bold text-slate-900">
                      {cart.totalQuantity}
                    </span>
                  </div>

                  <div className="flex justify-between border-t border-slate-200 pt-4">
                    <span className="font-bold text-slate-900">
                      Total Amount
                    </span>

                    <span className="text-2xl font-extrabold text-blue-700">
                      ₹{Number(cart.totalAmount).toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  disabled={cart.items.length === 0}
                  onClick={() => router.push("/checkout")}
                  className="mt-7 w-full rounded-xl bg-blue-600 py-3
                             font-bold text-white hover:bg-blue-700
                             disabled:opacity-50"
                >
                  Proceed to Checkout
                </button>

                <p className="mt-4 text-center text-[13px] font-medium text-slate-500">
                  Checkout functionality will be added separately.
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
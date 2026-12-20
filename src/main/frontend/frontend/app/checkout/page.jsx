
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const CART_API = "http://localhost:8080/api/v1/cart";
const PROFILE_API = "http://localhost:8080/api/v1/buyer-profile";

const emptyProfile = {
  recipientName: "",
  mobileNumber: "",
  houseBuildingNumber: "",
  streetArea: "",
  city: "",
  state: "",
  pinCode: "",
  landmark: "",
};

export default function CheckoutPage() {
  const router = useRouter();

  const [cart, setCart] = useState({
    items: [],
    totalItems: 0,
    totalQuantity: 0,
    totalAmount: 0,
  });

  const [profile, setProfile] = useState(emptyProfile);
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profileMissing, setProfileMissing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [shippingMethod, setShippingMethod] = useState("standard");
  const [paymentMethod, setPaymentMethod] = useState("later");

  // BACK BUTTON
  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/cart");
    }
  };

  // FETCH CART AND BUYER PROFILE
  useEffect(() => {
    const fetchCheckoutDetails = async () => {
      try {
        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (!token || !storedUser) {
          router.push("/login");
          return;
        }

        const user = JSON.parse(storedUser);

        if (user.role !== "BUYER") {
          setError("Only buyers can access checkout.");
          return;
        }

        setEmail(user.email || "");

        // Fetch cart
        const cartResponse = await fetch(CART_API, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (!cartResponse.ok) {
          throw new Error("Unable to load cart details.");
        }

        const cartData = await cartResponse.json();

        if (!cartData.items || cartData.items.length === 0) {
          router.push("/cart");
          return;
        }

        setCart(cartData);

        // Fetch buyer profile
        const profileResponse = await fetch(PROFILE_API, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (profileResponse.status === 401 ||
            profileResponse.status === 403) {
          throw new Error("Your session has expired. Please log in again.");
        }

        if (!profileResponse.ok) {
          const responseText = await profileResponse.text();

          // A missing profile may be returned as 404 or as a
          // server error containing "Buyer profile not found".
          if (
            profileResponse.status === 404 ||
            responseText.toLowerCase().includes("buyer profile not found")
          ) {
            setProfileMissing(true);
            return;
          }

          throw new Error("Unable to load your buyer profile.");
        }

        const profileData = await profileResponse.json();

        const filledProfile = {
          ...emptyProfile,
          ...profileData,
        };

        // Check whether all required profile fields are completed
        const requiredFields = [
          "recipientName",
          "mobileNumber",
          "houseBuildingNumber",
          "streetArea",
          "city",
          "state",
          "pinCode",
        ];

        const isComplete = requiredFields.every((field) =>
          String(filledProfile[field] || "").trim()
        );

        if (!isComplete) {
          setProfileMissing(true);
          return;
        }

        setProfile(filledProfile);
      } catch (err) {
        console.error("Checkout error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCheckoutDetails();
  }, [router]);

  // PLACE ORDER
  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (profileMissing) {
      alert("Please complete your buyer profile first.");
      router.push("/Buyerprofile");
      return;
    }

    if (!profile.recipientName || !profile.mobileNumber) {
      alert("Please complete your buyer profile first.");
      router.push("/Buyerprofile");
      return;
    }

    if (cart.items.length === 0) {
      alert("Your cart is empty.");
      router.push("/cart");
      return;
    }

    for (const item of cart.items) {
      if (item.quantity < item.minimumOrderQuantity) {
        alert(
          `${item.productName}: Minimum order quantity is ${item.minimumOrderQuantity}`
        );
        return;
      }
    }

    setSubmitting(true);

    try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      "http://localhost:8080/api/v1/orders",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          paymentMethod: "COD",
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || data.error || "Failed to place order"
      );
    }

    alert(`Order placed successfully! Order ID: ${data.orderNumber}`);

    // Redirect to order confirmation or order history
    // Example:
    // router.push("/buyer/orders");
    router.push("/Orders");

  } catch (error) {
    console.error("Order placement error:", error);
    alert(error.message || "Something went wrong while placing your order.");
  } finally {
    setSubmitting(false);
  }
  };

  // LOADING
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <p className="text-lg font-semibold text-slate-600">
          Loading checkout...
        </p>
      </div>
    );
  }

  // ERROR
  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 px-4">
        <p className="text-red-600 mb-4 text-center">{error}</p>

        <button
          onClick={() => router.push("/cart")}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg"
        >
          Return to Cart
        </button>
      </div>
    );
  }

  // PROFILE NOT COMPLETED
  if (profileMissing) {
    return (
      <main className="min-h-screen bg-[#eaf5fa] flex items-center justify-center px-4">
        <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="text-5xl mb-5">📍</div>

          <h1 className="text-2xl font-extrabold text-slate-900">
            Complete Your Buyer Profile
          </h1>

          <p className="text-slate-600 mt-4 leading-relaxed">
            Your buyer profile is missing or incomplete.
            Please fill in your recipient name, mobile number
            and complete address before proceeding to checkout.
          </p>

          <button
            onClick={() => router.push("/Buyerprofile")}
            className="w-full mt-7 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition"
          >
            Complete My Profile
          </button>

          <button
            onClick={() => router.push("/cart")}
            className="w-full mt-3 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100"
          >
            Back to Cart
          </button>
        </div>
      </main>
    );
  }

  const total = Number(cart.totalAmount || 0);

  return (
    <main className="min-h-screen bg-[#eaf5fa] py-8 px-4">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">

        {/* HEADER */}
        <header className="px-6 md:px-10 py-6 border-b flex flex-col md:flex-row justify-between items-center gap-5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleBack}
              aria-label="Go back"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              ← Back
            </button>

            <h1 className="text-3xl font-extrabold text-blue-700">
              MarketPlace
            </h1>
          </div>

          <div className="flex items-center gap-3 text-sm font-semibold">
            <span className="text-green-600">✓ Cart</span>
            <span className="text-slate-300">━━━━</span>
            <span className="text-green-600">✓ Review</span>
            <span className="text-slate-300">━━━━</span>
            <span className="text-blue-700">● Checkout</span>
          </div>
        </header>

        <form onSubmit={handlePlaceOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-2">

            {/* LEFT: SHIPPING DETAILS */}
            <section className="p-6 md:p-10">
              <div className="flex justify-between items-center mb-6 gap-3">
                <h2 className="text-xl font-bold text-slate-900">
                  Shipping Address
                </h2>

                <button
                  type="button"
                  onClick={() => router.push("/Buyerprofile")}
                  className="text-sm font-semibold text-blue-700 hover:underline"
                >
                  Edit Profile
                </button>
              </div>

              <p className="text-sm text-green-700 bg-green-50 rounded-lg p-3 mb-6">
                ✓ Delivery details fetched from your buyer profile.
              </p>

              <div className="space-y-5">

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Recipient Name
                  </label>
                  <input
                    value={profile.recipientName}
                    readOnly
                    className="checkout-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    readOnly
                    className="checkout-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Mobile Number
                  </label>
                  <input
                    value={profile.mobileNumber}
                    readOnly
                    className="checkout-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    House / Building Number
                  </label>
                  <input
                    value={profile.houseBuildingNumber}
                    readOnly
                    className="checkout-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Street / Area
                  </label>
                  <input
                    value={profile.streetArea}
                    readOnly
                    className="checkout-input"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      City
                    </label>
                    <input
                      value={profile.city}
                      readOnly
                      className="checkout-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      State
                    </label>
                    <input
                      value={profile.state}
                      readOnly
                      className="checkout-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    PIN Code
                  </label>
                  <input
                    value={profile.pinCode}
                    readOnly
                    className="checkout-input"
                  />
                </div>

                {profile.landmark && (
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Landmark
                    </label>
                    <input
                      value={profile.landmark}
                      readOnly
                      className="checkout-input"
                    />
                  </div>
                )}
              </div>

              {/* SHIPPING METHOD */}
              <div className="mt-8">
                <h2 className="text-xl font-bold mb-4">
                  Shipping Method
                </h2>

                <label className="flex items-center justify-between border-2 border-blue-500 bg-blue-50 rounded-xl p-4 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shipping"
                      value="standard"
                      checked={shippingMethod === "standard"}
                      onChange={(e) =>
                        setShippingMethod(e.target.value)
                      }
                    />

                    <div>
                      <p className="font-bold text-slate-800">
                        Standard Shipping
                      </p>
                      <p className="text-xs text-slate-500">
                        Shipping charges to be confirmed
                      </p>
                    </div>
                  </div>

                  <span className="font-bold text-slate-700">
                    TBD
                  </span>
                </label>
              </div>

              {/* PAYMENT METHOD */}
              <div className="mt-8">
                <h2 className="text-xl font-bold mb-4">
                  Payment Option
                </h2>

                <label className="flex items-center gap-3 border rounded-xl p-4 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value="later"
                    checked={paymentMethod === "later"}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value)
                    }
                  />

                  <div>
                    <p className="font-semibold">
                      Payment after order confirmation
                    </p>

                    <p className="text-xs text-slate-500">
                      Payment arrangement will be confirmed separately.
                    </p>
                  </div>
                </label>

                <p className="text-xs text-slate-400 mt-3">
                  Online payment integration will be added separately.
                </p>
              </div>
            </section>

            {/* RIGHT: ORDER SUMMARY */}
            <aside className="bg-slate-50 p-6 md:p-10 border-l border-slate-200">
              <h2 className="text-xl font-bold text-slate-900 mb-6">
                Order Summary
              </h2>

              <div className="space-y-4">
                {cart.items.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex items-center gap-4 bg-white border border-slate-200 rounded-xl p-3"
                  >
                    <div className="w-16 h-16 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            e.currentTarget.nextElementSibling.style.display = "flex";
                          }}
                        />
                      ) : null}

                      <span
                        className="text-xs text-slate-400 text-center"
                        style={{
                          display: item.imageUrl ? "none" : "flex",
                        }}
                      >
                        No Image
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm text-slate-800">
                        {item.productName}
                      </h3>

                      <p className="text-xs text-slate-500 mt-1">
                        Quantity: {item.quantity}
                      </p>

                      <p className="text-xs text-slate-500">
                        Unit price: ₹{Number(item.price).toFixed(2)}
                      </p>
                    </div>

                    <p className="font-bold text-sm text-slate-900">
                      ₹{Number(item.subtotal).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              {/* PRICE DETAILS */}
              <div className="mt-8 space-y-4 border-t border-slate-200 pt-6">
                <div className="flex justify-between text-slate-600">
                  <span>Different products</span>
                  <span>{cart.totalItems}</span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Total quantity</span>
                  <span>{cart.totalQuantity}</span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span>To be confirmed</span>
                </div>

                <div className="border-t border-slate-300 pt-5 flex justify-between items-center">
                  <span className="text-lg font-bold text-slate-900">
                    Total
                  </span>

                  <span className="text-2xl font-extrabold text-blue-700">
                    ₹{total.toFixed(2)}
                  </span>
                </div>

                <p className="text-xs text-slate-400">
                  Final price, stock availability and shipping charges
                  must be confirmed by the server before order creation.
                </p>
              </div>

              {/* PLACE ORDER */}
              <button
                type="submit"
                disabled={submitting || cart.items.length === 0}
                className="w-full mt-8 py-4 rounded-xl bg-blue-600 text-white font-bold text-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                {submitting ? "Processing..." : "Place Order"}
              </button>

              <button
                type="button"
                onClick={() => router.push("/cart")}
                className="w-full mt-3 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100"
              >
                Back to Cart
              </button>

              <p className="text-center text-xs text-slate-400 mt-5">
                Your order details will be securely submitted to the marketplace.
              </p>
            </aside>
          </div>
        </form>
      </div>

      <style jsx>{`
        .checkout-input {
          width: 100%;
          padding: 12px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          background-color: #f8fafc;
          color: #0f172a !important;
          outline: none;
          font-size: 14px;
          font-weight: 500;
          cursor: not-allowed;
        }

        label {
          color: #1e293b;
        }

        h2 {
          color: #0f172a;
        }
      `}</style>
    </main>
  );
}

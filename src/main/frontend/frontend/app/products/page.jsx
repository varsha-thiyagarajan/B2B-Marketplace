
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const API_URL = `${API_BASE_URL}/api/v1`;

export default function ProductsPage() {
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [user, setUser] = useState(null);
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [addingProduct, setAddingProduct] = useState(null);
  const [error, setError] = useState("");

  // BACK BUTTON
  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  // LOAD CART FROM BACKEND
  const fetchCart = async () => {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}/cart`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/login");
      return;
    }

    if (!response.ok) {
      throw new Error("Unable to load your cart");
    }

    const data = await response.json();
    setCartCount(Number(data.totalQuantity || 0));
  };

  // LOAD USER AND PRODUCTS
  useEffect(() => {
    const loadPage = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (!token || !storedUser) {
          router.push("/login");
          return;
        }

        const userData = JSON.parse(storedUser);
        setUser(userData);

        if (userData.role === "ADMIN") {
          router.push("/admin");
          return;
        }

        if (
          userData.role !== "BUYER" &&
          userData.role !== "SELLER"
        ) {
          throw new Error("Invalid user role");
        }

        // SELLER VERIFICATION
        if (userData.role === "SELLER") {
          const profileResponse = await fetch(
            `${API_URL}/profile`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!profileResponse.ok) {
            throw new Error("Unable to load seller verification");
          }

          const profile = await profileResponse.json();

          setVerificationStatus(
            profile.verificationStatus || "UNKNOWN"
          );
        }

        // FETCH PRODUCTS
        const endpoint =
          userData.role === "BUYER"
            ? `${API_URL}/products`
            : `${API_URL}/products/seller/${userData.id}`;

        const response = await fetch(endpoint, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.push("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load products");
        }

        const data = await response.json();
        setProducts(Array.isArray(data) ? data : []);

        // EACH BUYER LOADS THEIR OWN CART
        if (userData.role === "BUYER") {
          await fetchCart();
        }
      } catch (err) {
        console.error(err);

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    loadPage();
  }, [router]);

  // SEARCH PRODUCTS
  const filteredProducts = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    return products.filter((product) => {
      return (
        product.name?.toLowerCase().includes(term) ||
        product.category?.toLowerCase().includes(term) ||
        product.description?.toLowerCase().includes(term)
      );
    });
  }, [products, searchTerm]);

  // GROUP PRODUCTS BY CATEGORY
  const groupedProducts = useMemo(() => {
    return filteredProducts.reduce((groups, product) => {
      const category =
        product.category?.trim() || "Other Products";

      if (!groups[category]) {
        groups[category] = [];
      }

      groups[category].push(product);

      return groups;
    }, {});
  }, [filteredProducts]);

  // ADD TO CART
  const handleAddToCart = async (product) => {
    try {
      setAddingProduct(product.id);

      const token = localStorage.getItem("token");
      const quantity = Number(
        product.minimumOrderQuantity || 1
      );

      const response = await fetch(`${API_URL}/cart`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          quantity,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to add product to cart"
        );
      }

      await fetchCart();

      alert(`${product.name} added to your cart!`);
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to add product to cart"
      );
    } finally {
      setAddingProduct(null);
    }
  };

  // DELETE PRODUCT - SELLER
  const handleDelete = async (productId) => {
    if (!window.confirm("Delete this product?")) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/products/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete product");
      }

      setProducts((previous) =>
        previous.filter((product) => product.id !== productId)
      );

      alert("Product deleted successfully");
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to delete product"
      );
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  // PRODUCT IMAGE URL
  const getProductImageUrl = (imageUrl) => {
    if (!imageUrl) return "";

    if (
      imageUrl.startsWith("http://") ||
      imageUrl.startsWith("https://")
    ) {
      return imageUrl;
    }

    return `${API_BASE_URL}/${imageUrl.replace(/^\/+/, "")}`;
  };

  // LOADING
  if (loading) {
    return (
      <div
        className={`${jakarta.className} flex min-h-screen items-center justify-center bg-gray-50 antialiased`}
      >
        <p className="text-lg font-bold text-gray-700">
          Loading marketplace...
        </p>
      </div>
    );
  }

  // ERROR
  if (error) {
    return (
      <div
        className={`${jakarta.className} flex min-h-screen items-center justify-center bg-gray-50 p-6 antialiased`}
      >
        <div className="rounded-xl bg-white p-8 text-center shadow">
          <h2 className="text-xl font-extrabold text-red-600">
            Unable to load marketplace
          </h2>

          <p className="mt-3 font-medium text-gray-700">
            {error}
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // MAIN PAGE
  return (
    <main
      className={`${jakarta.className} min-h-screen bg-gray-50 text-gray-900 antialiased`}
    >
      {/* MARKETPLACE NAVIGATION */}
      <nav className="sticky top-0 z-30 border-b bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <button
            onClick={handleBack}
            aria-label="Go back"
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-3 text-sm font-bold text-gray-800 hover:bg-gray-50"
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

          <button
            onClick={() => router.push("/")}
            className="text-2xl font-extrabold tracking-tight text-blue-700"
          >
            MarketPlace
          </button>

          <div className="flex flex-1 items-center gap-2 md:max-w-xl">
            <input
              type="text"
              placeholder="Search for products, categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-[15px] font-medium text-gray-900 outline-none placeholder:text-gray-500 focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-3">
            {user?.role === "BUYER" && (
              <button
                onClick={() => router.push("/cart")}
                className="rounded-lg bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700"
              >
                🛒 Cart ({cartCount})
              </button>
            )}

            <button
              onClick={() => router.push("/profile")}
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm font-bold text-gray-800 hover:bg-gray-50"
            >
              My Profile
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
            >
              Logout
            </button>
          </div>
        </div>

        {/* CATEGORY NAVIGATION */}
        <div className="border-t bg-white">
          <div className="mx-auto flex max-w-7xl gap-7 overflow-x-auto px-5 py-3">
            <button
              onClick={() => setSearchTerm("")}
              className="whitespace-nowrap text-sm font-bold text-blue-700"
            >
              All Categories
            </button>

            {[
              ...new Set(
                products.map((product) => product.category).filter(Boolean)
              ),
            ].map((category) => (
              <button
                key={category}
                onClick={() => setSearchTerm(category)}
                className="whitespace-nowrap text-sm font-semibold text-gray-700 hover:text-blue-700"
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* PAGE CONTENT */}
      <div className="mx-auto max-w-7xl px-5 py-8">
        {user?.role === "SELLER" ? (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                Manage Your Products
              </h1>

              <p className="mt-1 text-[15px] font-medium text-gray-600">
                Manage your product listings and inventory.
              </p>
            </div>

            {verificationStatus === "APPROVED" && (
              <button
                onClick={() => router.push("/products/new")}
                className="rounded-lg bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700"
              >
                + Add Product
              </button>
            )}

            {verificationStatus !== "APPROVED" && (
              <div className="rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">
                Your seller verification is{" "}
                {verificationStatus || "unavailable"}.
              </div>
            )}
          </div>
        ) : (
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
              Explore Products
            </h1>

            <p className="mt-1 text-[15px] font-medium text-gray-600">
              Discover products from trusted sellers.
            </p>
          </div>
        )}

        {/* CATEGORY SECTIONS */}
        {Object.keys(groupedProducts).length === 0 ? (
          <div className="rounded-xl bg-white p-16 text-center">
            <div className="text-5xl">📦</div>

            <h2 className="mt-4 text-xl font-extrabold">
              No products found
            </h2>

            <p className="mt-2 font-medium text-gray-600">
              Try another search or check back later.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {Object.entries(groupedProducts).map(
              ([category, categoryProducts]) => (
                <section key={category}>
                  <div className="mb-5 flex items-center justify-between border-b pb-3">
                    <div>
                      <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
                        {category}
                      </h2>

                      <p className="mt-1 text-sm font-semibold text-gray-600">
                        {categoryProducts.length} products available
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {categoryProducts.map((product) => {
                      const stock = Number(product.quantity || 0);
                      const inStock = stock > 0;

                      return (
                        <article
                          key={product.id}
                          className="overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
                        >
                          {/* PRODUCT IMAGE */}
                          <div className="relative flex h-56 items-center justify-center bg-gray-100">
                            {product.imageUrl ? (
                              <img
                                src={getProductImageUrl(product.imageUrl)}
                                alt={product.name}
                                className="h-full w-full object-contain p-3"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <span className="text-5xl">📦</span>
                            )}

                            <span
                              className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-extrabold ${
                                inStock
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {inStock ? "In Stock" : "Out of Stock"}
                            </span>
                          </div>

                          {/* PRODUCT DETAILS */}
                          <div className="p-4">
                            <h3 className="line-clamp-2 min-h-12 text-[17px] font-bold leading-snug text-gray-900">
                              {product.name}
                            </h3>

                            {user?.role === "BUYER" &&
                              product.sellerName && (
                                <p className="mt-1 text-[13px] font-semibold text-gray-600">
                                  Seller: {product.sellerName}
                                </p>
                              )}

                            <p className="mt-2 line-clamp-2 min-h-10 text-sm font-medium leading-relaxed text-gray-600">
                              {product.description ||
                                "No description available."}
                            </p>

                            <div className="mt-4">
                              <p className="text-2xl font-extrabold text-gray-900">
                                ₹
                                {Number(
                                  product.price || 0
                                ).toLocaleString("en-IN")}
                              </p>

                              <p className="text-[13px] font-semibold text-gray-600">
                                Per unit
                              </p>
                            </div>

                            <div className="mt-4 flex justify-between border-t pt-3 text-sm">
                              <div>
                                <p className="text-[13px] font-semibold text-gray-500">
                                  Available stock
                                </p>

                                <p className="font-bold text-gray-900">
                                  {stock}
                                </p>
                              </div>

                              <div className="text-right">
                                <p className="text-[13px] font-semibold text-gray-500">
                                  Minimum order
                                </p>

                                <p className="font-bold text-gray-900">
                                  {product.minimumOrderQuantity ?? 1}
                                </p>
                              </div>
                            </div>

                            {/* BUYER ACTION */}
                            {user?.role === "BUYER" && (
                              <button
                                disabled={
                                  !inStock ||
                                  addingProduct === product.id
                                }
                                onClick={() => handleAddToCart(product)}
                                className={`mt-4 w-full rounded-lg px-4 py-3 text-sm font-bold transition ${
                                  !inStock
                                    ? "cursor-not-allowed bg-gray-200 text-gray-600"
                                    : "bg-blue-600 text-white hover:bg-blue-700"
                                }`}
                              >
                                {!inStock
                                  ? "Out of Stock"
                                  : addingProduct === product.id
                                    ? "Adding..."
                                    : "Add to Cart"}
                              </button>
                            )}

                            {/* SELLER ACTIONS */}
                            {user?.role === "SELLER" && (
                              <div className="mt-4 flex gap-2">
                                <button
                                  onClick={() =>
                                    router.push(
                                      `/products/edit/${product.id}`
                                    )
                                  }
                                  className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-bold text-white"
                                >
                                  Edit
                                </button>

                                <button
                                  onClick={() => handleDelete(product.id)}
                                  className="flex-1 rounded-lg border border-red-300 py-2 text-sm font-bold text-red-700"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )
            )}
          </div>
        )}
      </div>

      <footer className="border-t bg-white py-6 text-center text-xs font-medium text-gray-500">
        © 2026 MarketPlace. All rights reserved.
      </footer>
    </main>
  );
}

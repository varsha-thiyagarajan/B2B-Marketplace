"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditProductPage() {
  const { id } = useParams();
  const router = useRouter();

  const [product, setProduct] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
    minimumOrderQuantity: "",
    category: "",
    imageUrl: "",
  });

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD PRODUCT
  // ==========================================

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (!token || !storedUser) {
          router.push("/login");
          return;
        }

        const user = JSON.parse(storedUser);

        // Only SELLER can access edit page
        if (user.role !== "SELLER") {
          router.push("/products");
          return;
        }

        const response = await fetch(
          `http://localhost:8080/api/v1/products/${id}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load product");
        }

        const data = await response.json();

        setProduct({
          name: data.name || "",
          description: data.description || "",
          price: data.price || "",
          quantity: data.quantity || "",
          minimumOrderQuantity:
            data.minimumOrderQuantity || "",
          category: data.category || "",
          imageUrl: data.imageUrl || "",
        });
      } catch (error) {
        console.error(error);
        setError("Unable to load product.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id, router]);

  // ==========================================
  // UPDATE PRODUCT
  // ==========================================

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setUpdating(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:8080/api/v1/products/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(product),
        }
      );

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error(
            "You are not allowed to update this product."
          );
        }

        throw new Error("Failed to update product.");
      }

      alert("Product updated successfully!");

      router.push("/products");
    } catch (error) {
      console.error(error);
      setError(error.message);
    } finally {
      setUpdating(false);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-black">Loading product...</p>
      </div>
    );
  }

  // ==========================================
  // FORM
  // ==========================================

  return (
    <main className="min-h-screen bg-slate-50 py-10">

      <div className="max-w-3xl mx-auto px-6">

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">

          {/* TITLE */}

          <h1 className="text-2xl font-bold text-slate-900">
            Edit Product
          </h1>

          <p className="text-slate-600 mt-1">
            Update your product information
          </p>

          {/* ERROR */}

          {error && (
            <div className="mt-5 p-4 rounded-lg bg-red-50 text-red-600">
              {error}
            </div>
          )}

          <form
            onSubmit={handleUpdate}
            className="mt-8 space-y-5"
          >

            {/* NAME */}

            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Product Name
              </label>

              <input
                type="text"
                value={product.name}
                onChange={(e) =>
                  setProduct({
                    ...product,
                    name: e.target.value,
                  })
                }
                className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* DESCRIPTION */}

            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Description
              </label>

              <textarea
                value={product.description}
                onChange={(e) =>
                  setProduct({
                    ...product,
                    description: e.target.value,
                  })
                }
                rows="4"
                className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* PRICE */}

            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Price
              </label>

              <input
                type="number"
                value={product.price}
                onChange={(e) =>
                  setProduct({
                    ...product,
                    price: e.target.value,
                  })
                }
                className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* QUANTITY */}

            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Quantity
              </label>

              <input
                type="number"
                value={product.quantity}
                onChange={(e) =>
                  setProduct({
                    ...product,
                    quantity: e.target.value,
                  })
                }
                className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* MINIMUM ORDER QUANTITY */}

            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Minimum Order Quantity
              </label>

              <input
                type="number"
                value={product.minimumOrderQuantity}
                onChange={(e) =>
                  setProduct({
                    ...product,
                    minimumOrderQuantity: e.target.value,
                  })
                }
                className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* CATEGORY */}

            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Category
              </label>

              <input
                type="text"
                value={product.category}
                onChange={(e) =>
                  setProduct({
                    ...product,
                    category: e.target.value,
                  })
                }
                className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* BUTTONS */}

            <div className="flex gap-4 pt-4">

              <button
                type="button"
                onClick={() => router.push("/products")}
                className="flex-1 px-5 py-3 rounded-xl border border-slate-300 bg-white text-black font-semibold hover:bg-slate-100 transition"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={updating}
                className="flex-1 px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {updating
                  ? "Updating..."
                  : "Update Product"}
              </button>

            </div>

          </form>

        </div>

      </div>

    </main>
  );
}
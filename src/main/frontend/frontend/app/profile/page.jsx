"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function SellerProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    companyName: "",
    companyAddress: "",
    businessCategory: "",
    companyDescription: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // LOAD SELLER PROFILE
  // ==========================================

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (!token || !storedUser) {
          router.push("/login");
          return;
        }

        const user = JSON.parse(storedUser);

        // Profile is ONLY for SELLERS
        if (user.role !== "SELLER") {
          router.push("/");
          return;
        }

        const response = await fetch(
          "http://localhost:8080/api/v1/profile",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load profile");
        }

        const data = await response.json();

        setProfile({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          companyName: data.companyName || "",
          companyAddress: data.companyAddress || "",
          businessCategory: data.businessCategory || "",
          companyDescription: data.companyDescription || "",
        });
      } catch (error) {
        console.error(error);
        setError("Unable to load seller profile.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [router]);

  // ==========================================
  // HANDLE INPUT
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // SAVE PROFILE
  // ==========================================

  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Basic validation
    if (
      !profile.phone.trim() ||
      !profile.companyName.trim() ||
      !profile.companyAddress.trim() ||
      !profile.businessCategory.trim()
    ) {
      setError(
        "Please complete all required seller profile details."
      );
      return;
    }

    try {
      setSaving(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:8080/api/v1/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            phone: profile.phone,
            companyName: profile.companyName,
            companyAddress: profile.companyAddress,
            businessCategory: profile.businessCategory,
            companyDescription: profile.companyDescription,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to save profile");
      }

      const updatedProfile = await response.json();

      setProfile((prev) => ({
        ...prev,
        ...updatedProfile,
      }));

      setSuccess("Seller profile saved successfully!");

      // Return to home after successful save
      setTimeout(() => {
        router.push("/");
      }, 1000);
    } catch (error) {
      console.error(error);
      setError("Unable to save seller profile.");
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-black">
          Loading seller profile...
        </p>
      </main>
    );
  }

  // ==========================================
  // PROFILE PAGE
  // ==========================================

  return (
    <main className="min-h-screen bg-slate-50 py-10">

      <div className="max-w-3xl mx-auto px-6">

        {/* BACK BUTTON */}

        <button
          onClick={() => router.back()}
          className="mb-6 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-100 transition"
        >
          ← Back
        </button>

        {/* MAIN CARD */}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">

          {/* HEADER */}

          <h1 className="text-3xl font-bold text-slate-900">
            Seller Profile
          </h1>

          <p className="text-slate-600 mt-2">
            Complete your company and contact details.
          </p>

          {/* WARNING */}

          {(!profile.phone ||
            !profile.companyName ||
            !profile.companyAddress ||
            !profile.businessCategory) && (
            <div className="mt-6 p-4 rounded-xl border border-red-200 bg-red-50">
              <p className="font-semibold text-red-700">
                ⚠ Complete your seller profile
              </p>

              <p className="text-red-600 text-sm mt-1">
                Please fill in your company and contact
                details before continuing.
              </p>
            </div>
          )}

          {/* SUCCESS */}

          {success && (
            <div className="mt-6 p-4 rounded-xl border border-green-200 bg-green-50 text-green-700">
              {success}
            </div>
          )}

          {/* ERROR */}

          {error && (
            <div className="mt-6 p-4 rounded-xl border border-red-200 bg-red-50 text-red-700">
              {error}
            </div>
          )}

          {/* FORM */}

          <form
            onSubmit={handleSave}
            className="mt-8 space-y-6"
          >

            {/* NAME */}

            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Name
              </label>

              <input
                type="text"
                value={profile.name}
                readOnly
                className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-slate-100 text-black"
              />
            </div>

            {/* EMAIL */}

            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Email
              </label>

              <input
                type="email"
                value={profile.email}
                readOnly
                className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-slate-100 text-black"
              />
            </div>

            {/* PHONE */}

            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Phone Number *
              </label>

              <input
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* COMPANY NAME */}

            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Company Name *
              </label>

              <input
                type="text"
                name="companyName"
                value={profile.companyName}
                onChange={handleChange}
                placeholder="Enter company name"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* COMPANY ADDRESS */}

            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Company Address *
              </label>

              <textarea
                name="companyAddress"
                value={profile.companyAddress}
                onChange={handleChange}
                placeholder="Enter company address"
                rows="3"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* BUSINESS CATEGORY */}

            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Business Category *
              </label>

              <input
                type="text"
                name="businessCategory"
                value={profile.businessCategory}
                onChange={handleChange}
                placeholder="Example: Industrial Products"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* COMPANY DESCRIPTION */}

            <div>
              <label className="block text-sm font-semibold text-black mb-2">
                Company Description
              </label>

              <textarea
                name="companyDescription"
                value={profile.companyDescription}
                onChange={handleChange}
                placeholder="Tell buyers about your company"
                rows="5"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* SAVE BUTTON */}

            <div className="pt-4">

              <button
                type="submit"
                disabled={saving}
                className="w-full px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition disabled:opacity-50"
              >
                {saving
                  ? "Saving Profile..."
                  : "Save Profile"}
              </button>

            </div>

          </form>

        </div>

      </div>

    </main>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const API_URL = `${API_BASE_URL}/api/v1/buyer-profile`;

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

const fields = [
  { name: "recipientName", label: "Recipient Name", type: "text" },
  { name: "mobileNumber", label: "Mobile Number", type: "tel" },
  {
    name: "houseBuildingNumber",
    label: "House / Building Number",
    type: "text",
  },
  { name: "streetArea", label: "Street / Area", type: "text" },
  { name: "city", label: "City", type: "text" },
  { name: "state", label: "State", type: "text" },
  { name: "pinCode", label: "PIN Code", type: "text" },
  { name: "landmark", label: "Landmark (Optional)", type: "text" },
];

// Safely read API response
const parseResponse = async (response) => {
  const text = await response.text();

  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export default function BuyerProfile() {
  const router = useRouter();

  const [profile, setProfile] = useState({ ...emptyProfile });
  const [savedProfile, setSavedProfile] = useState({ ...emptyProfile });

  const [isEditing, setIsEditing] = useState(false);
  const [isNewProfile, setIsNewProfile] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    text: "",
    type: "",
  });

  // Get JWT token
  const getToken = () => {
    return localStorage.getItem("token");
  };

  // Fetch buyer profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = getToken();

        if (!token) {
          throw new Error("Please log in to view your profile.");
        }

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 404) {
          setIsNewProfile(true);
          setIsEditing(true);
          return;
        }

        if (response.status === 401 || response.status === 403) {
          throw new Error("Session expired. Please log in again.");
        }

        if (!response.ok) {
          throw new Error("Unable to fetch buyer profile.");
        }

        const data = await parseResponse(response);

        if (!data || Object.keys(data).length === 0) {
          setIsNewProfile(true);
          setIsEditing(true);
          return;
        }

        const filledProfile = {
          ...emptyProfile,
          ...data,
        };

        setProfile(filledProfile);
        setSavedProfile(filledProfile);
      } catch (error) {
        setMessage({
          text: error instanceof Error
            ? error.message
            : "Something went wrong.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Create or update profile
  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage({ text: "", type: "" });

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(API_URL, {
        method: isNewProfile ? "POST" : "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profile),
      });

      const data = await parseResponse(response);

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error("Session expired. Please log in again.");
        }

        throw new Error(
          data?.message || `Unable to save profile (${response.status}).`
        );
      }

      const updatedProfile = {
        ...emptyProfile,
        ...(data || profile),
      };

      setProfile(updatedProfile);
      setSavedProfile(updatedProfile);

      setIsNewProfile(false);
      setIsEditing(false);

      setMessage({
        text: isNewProfile
          ? "Profile created successfully!"
          : "Profile updated successfully!",
        type: "success",
      });
    } catch (error) {
      setMessage({
        text: error instanceof Error
          ? error.message
          : "Something went wrong.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  // Cancel editing and restore saved details
  const handleCancel = () => {
    setProfile({ ...savedProfile });
    setIsEditing(false);

    setMessage({
      text: "",
      type: "",
    });
  };

  // Loading screen
  if (loading) {
    return (
      <div
        className={`${poppins.className} min-h-screen flex items-center justify-center bg-gray-50`}
      >
        <p className="text-gray-500 animate-pulse">
          Loading profile...
        </p>
      </div>
    );
  }

  return (
    <div
      className={`${poppins.className} min-h-screen bg-gray-50 py-10 px-4`}
    >
      <button
        onClick={handleBack}
        aria-label="Go back"
        className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-3 text-sm font-bold text-gray-800 hover:bg-gray-50"
      >
        GO BACK
      </button>

      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-6 md:p-10">

        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">
              My Buyer Profile
            </h1>

            <p className="text-gray-500 text-sm mt-2">
              {isNewProfile
                ? "Add your details to get started."
                : "Manage your personal and address details."}
            </p>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={() => {
                setIsEditing(true);
                setMessage({ text: "", type: "" });
              }}
              className="bg-blue-600 text-white text-sm font-medium px-5 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Edit
            </button>
          )}
        </div>

        {/* Success and error messages */}
        {message.text && (
          <div
            className={`mb-6 text-sm font-medium px-4 py-3 rounded-lg ${
              message.type === "error"
                ? "bg-red-50 text-red-700"
                : "bg-green-50 text-green-700"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Profile form */}
        <form onSubmit={handleSave}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fields.map((field) => (
              <div key={field.name}>
                <label
                  htmlFor={field.name}
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  {field.label}
                </label>

                <input
                  id={field.name}
                  type={field.type}
                  name={field.name}
                  value={profile[field.name] || ""}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required={field.name !== "landmark"}
                  maxLength={
                    field.name === "mobileNumber"
                      ? 15
                      : field.name === "pinCode"
                        ? 6
                        : undefined
                  }
                  placeholder={isEditing ? field.label : ""}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 text-[15px] placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed"
                />
              </div>
            ))}
          </div>

          {/* Save and Cancel buttons */}
          {isEditing && (
            <div className="flex flex-wrap gap-3 mt-10">
              <button
                type="submit"
                disabled={saving}
                className="bg-green-600 text-white text-sm font-medium px-6 py-2.5 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : isNewProfile
                    ? "Save Profile"
                    : "Update Changes"}
              </button>

              {!isNewProfile && (
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="bg-gray-200 text-gray-800 text-sm font-medium px-6 py-2.5 rounded-lg hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

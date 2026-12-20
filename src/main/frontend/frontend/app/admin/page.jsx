
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_BASE = `${
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"
}/api/v1`;

export default function AdminPage() {
    const router = useRouter();

    const [sellers, setSellers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState(null);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const loadPendingSellers = useCallback(async () => {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (!token || !storedUser) {
            router.replace("/login");
            return;
        }

        let user;

        try {
            user = JSON.parse(storedUser);
        } catch {
            localStorage.removeItem("user");
            localStorage.removeItem("token");
            router.replace("/login");
            return;
        }

        if (user?.role !== "ADMIN") {
            router.replace("/");
            return;
        }

        try {
            const response = await fetch(
                `${API_BASE}/admin/sellers/pending`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    cache: "no-store",
                }
            );

            const data = await response.json().catch(() => null);

            if (response.status === 401 || response.status === 403) {
                setError(
                    "Your admin session is invalid or does not have permission."
                );
                return;
            }

            if (!response.ok) {
                setError(
                    typeof data === "string"
                        ? data
                        : data?.message ||
                          data?.error ||
                          "Could not load pending seller applications."
                );
                return;
            }

            setSellers(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setError("Unable to connect to the backend.");
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        loadPendingSellers();
    }, [loadPendingSellers]);

    const handleSellerDecision = async (sellerId, decision) => {
        const action = decision === "approve" ? "approve" : "reject";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this seller application?`
        );

        if (!confirmed) return;

        setActionId(sellerId);
        setError("");
        setNotice("");

        try {
            const token = localStorage.getItem("token");

            const response = await fetch(
                `${API_BASE}/admin/sellers/${sellerId}/${action}`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                setError(
                    typeof data === "string"
                        ? data
                        : data?.message ||
                          data?.error ||
                          `Unable to ${action} seller.`
                );
                return;
            }

            setSellers((current) =>
                current.filter((seller) => seller.id !== sellerId)
            );

            setNotice(
                `Seller application ${
                    decision === "approve" ? "approved" : "rejected"
                } successfully.`
            );
        } catch (err) {
            console.error(err);
            setError("Unable to connect to the backend.");
        } finally {
            setActionId(null);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/login");
    };

    const pendingCount = sellers.length;

    return (
        <main className="min-h-screen bg-slate-50">
            <header className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                            AI B2B Marketplace
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
                            Admin Dashboard
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="hidden sm:inline-flex rounded-full bg-blue-50 text-blue-700 px-4 py-2 text-sm font-semibold">
                            Administrator
                        </span>

                        <button
                            onClick={handleLogout}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                        >
                            Log out
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-10">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Seller verification
                        </h2>
                        <p className="text-slate-600 mt-1">
                            Review company applications and approve or reject seller access.
                        </p>
                    </div>

                    <button
                        onClick={loadPendingSellers}
                        disabled={loading}
                        className="inline-flex items-center justify-center rounded-lg bg-white border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                    >
                        {loading ? "Refreshing..." : "Refresh applications"}
                    </button>
                </div>

                <section className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <p className="text-sm font-medium text-slate-500">
                            Pending applications
                        </p>
                        <p className="text-4xl font-bold text-slate-950 mt-3">
                            {loading ? "—" : pendingCount}
                        </p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <p className="text-sm font-medium text-slate-500">
                            Review queue
                        </p>
                        <p className="text-lg font-bold text-amber-700 mt-4">
                            {pendingCount > 0
                                ? "Action required"
                                : "All caught up"}
                        </p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <p className="text-sm font-medium text-slate-500">
                            Access policy
                        </p>
                        <p className="text-lg font-bold text-slate-900 mt-4">
                            Admin approval required
                        </p>
                    </div>
                </section>

                {notice && (
                    <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-medium text-green-800">
                        {notice}
                    </div>
                )}

                {error && (
                    <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
                        {error}
                    </div>
                )}

                <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-slate-900 text-lg">
                                Pending seller applications
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">
                                Check the submitted business information before making a decision.
                            </p>
                        </div>

                        <span className="rounded-full bg-amber-50 text-amber-800 px-3 py-1 text-xs font-bold">
                            {pendingCount} PENDING
                        </span>
                    </div>

                    {loading ? (
                        <div className="p-12 text-center text-slate-500">
                            Loading seller applications...
                        </div>
                    ) : sellers.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="mx-auto w-14 h-14 rounded-full bg-green-50 flex items-center justify-center text-green-700 text-2xl">
                                ✓
                            </div>
                            <h4 className="text-lg font-bold text-slate-900 mt-4">
                                No pending applications
                            </h4>
                            <p className="text-slate-500 mt-2">
                                New seller registrations awaiting verification will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-200">
                            {sellers.map((seller) => (
                                <article key={seller.id} className="p-6">
                                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-3">
                                                <h4 className="text-xl font-bold text-slate-950">
                                                    {seller.companyName || "Company name not provided"}
                                                </h4>

                                                <span className="rounded-full bg-amber-50 text-amber-800 px-3 py-1 text-xs font-bold">
                                                    {seller.verificationStatus || "PENDING"}
                                                </span>
                                            </div>

                                            <p className="text-sm text-slate-500 mt-2">
                                                Application #{seller.id}
                                            </p>

                                            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-5 mt-6">
                                                <div>
                                                    <p className="text-xs uppercase tracking-wide font-bold text-slate-400">
                                                        Contact person
                                                    </p>
                                                    <p className="text-sm font-semibold text-slate-800 mt-1">
                                                        {seller.name || "Not provided"}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs uppercase tracking-wide font-bold text-slate-400">
                                                        Business email
                                                    </p>
                                                    <p className="text-sm font-semibold text-slate-800 mt-1 break-all">
                                                        {seller.email || "Not provided"}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs uppercase tracking-wide font-bold text-slate-400">
                                                        Phone
                                                    </p>
                                                    <p className="text-sm font-semibold text-slate-800 mt-1">
                                                        {seller.phone || "Not provided"}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs uppercase tracking-wide font-bold text-slate-400">
                                                        Business category
                                                    </p>
                                                    <p className="text-sm font-semibold text-slate-800 mt-1">
                                                        {seller.businessCategory || "Not provided"}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs uppercase tracking-wide font-bold text-slate-400">
                                                        Company address
                                                    </p>
                                                    <p className="text-sm font-semibold text-slate-800 mt-1">
                                                        {seller.companyAddress || "Not provided"}
                                                    </p>
                                                </div>

                                                <div className="sm:col-span-2 xl:col-span-3">
                                                    <p className="text-xs uppercase tracking-wide font-bold text-slate-400">
                                                        Company description
                                                    </p>
                                                    <p className="text-sm text-slate-700 mt-1 leading-relaxed whitespace-pre-wrap">
                                                        {seller.companyDescription || "No company description provided."}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex lg:flex-col gap-3 lg:w-36 shrink-0">
                                            <button
                                                onClick={() =>
                                                    handleSellerDecision(seller.id, "approve")
                                                }
                                                disabled={actionId === seller.id}
                                                className="flex-1 rounded-lg bg-green-600 hover:bg-green-700 disabled:bg-green-300 px-4 py-3 text-sm font-bold text-white transition"
                                            >
                                                {actionId === seller.id
                                                    ? "Please wait..."
                                                    : "Approve"}
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleSellerDecision(seller.id, "reject")
                                                }
                                                disabled={actionId === seller.id}
                                                className="flex-1 rounded-lg bg-white border border-red-300 hover:bg-red-50 disabled:opacity-50 px-4 py-3 text-sm font-bold text-red-700 transition"
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}


"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function LoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/v1/users/login`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, password }),
                }
            );

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                setError(
                    typeof data === "string"
                        ? data
                        : data?.message || data?.error || "Invalid email or password."
                );
                return;
            }

            if (!data?.token || !data?.role) {
                setError("Login response is missing the token or user role.");
                return;
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem(
                "user",
                JSON.stringify({
                    id: data.id,
                    name: data.name,
                    email: data.email,
                    role: data.role,
                })
            );

            if (data.role === "ADMIN") {
                router.push("/admin");
            } else {
                router.push("/");
            }
        } catch (err) {
            setError("Unable to connect to backend.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center px-6 py-14">
            <div className="absolute top-0 left-0 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-200/30 rounded-full blur-3xl" />

            <div className="relative w-full max-w-6xl">
                <div className="grid lg:grid-cols-2 bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200">
                    {/* LEFT PANEL */}
                    <div className="hidden lg:flex relative bg-gradient-to-br from-blue-600 to-cyan-500 p-14 text-white flex-col justify-between">
                        <div>
                            <div
                                className="flex items-center gap-3 cursor-pointer"
                                onClick={() => router.push("/")}
                            >
                                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                                    <span className="text-2xl font-bold">B</span>
                                </div>
                                <div>
                                    <h1 className="font-bold text-2xl">B2B</h1>
                                    <p className="text-sm text-blue-100 mt-1">Marketplace</p>
                                </div>
                            </div>

                            <div className="mt-24">
                                <p className="uppercase tracking-widest text-base text-blue-100 font-bold">
                                    Welcome Back
                                </p>
                                <h2 className="text-5xl font-bold leading-tight mt-5">
                                    Buy and Sell Products
                                    <br />
                                    with Ease
                                </h2>
                                <p className="mt-7 text-lg text-blue-50 leading-relaxed max-w-md">
                                    Discover products, explore different categories, and connect with sellers. Find what you need and sell your products easily through one simple online marketplace.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-5">
                            <div className="bg-white/10 backdrop-blur rounded-xl p-5 border border-white/20">
                                <p className="text-3xl font-bold">B2B</p>
                                <p className="text-base text-blue-100 mt-2">Global marketplace</p>
                            </div>
                        </div>
                    </div>

                    {/* LOGIN FORM */}
                    <div className="p-9 sm:p-14 lg:p-16">
                        <div className="lg:hidden flex items-center gap-3 mb-12">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 flex items-center justify-center">
                                <span className="text-white text-2xl font-bold">B</span>
                            </div>
                            <div>
                                <h1 className="font-bold text-2xl text-slate-900">B2B</h1>
                                <p className="text-sm text-slate-600 mt-1">Marketplace</p>
                            </div>
                        </div>

                        <div>
                            <p className="text-blue-600 text-base font-bold uppercase tracking-widest">
                                Account Login
                            </p>
                            <h2 className="text-5xl font-bold text-slate-950 mt-5">
                                Welcome back
                            </h2>
                            <p className="text-lg text-slate-600 mt-5 leading-relaxed">
                                Sign in to continue to your marketplace.
                            </p>
                        </div>

                        <form onSubmit={handleLogin} className="mt-10 space-y-7">
                            <div>
                                <label className="block text-base font-bold text-slate-800 mb-3">
                                    Email address
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@company.com"
                                    autoComplete="email"
                                    className="w-full px-5 py-4 rounded-xl border border-slate-300 bg-slate-50 text-base text-slate-900 placeholder:text-slate-500 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                    required
                                />
                            </div>

                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <label className="block text-base font-bold text-slate-800">
                                        Password
                                    </label>
                                    <button
                                        type="button"
                                        className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                                    >
                                        Forgot password?
                                    </button>
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    className="w-full px-5 py-4 rounded-xl border border-slate-300 bg-slate-50 text-base text-slate-900 placeholder:text-slate-500 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                                    required
                                />
                            </div>

                            {error && (
                                <div className="rounded-xl bg-red-50 border border-red-200 px-5 py-4">
                                    <p className="text-base text-red-600 font-medium">
                                        {error}
                                    </p>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-base text-white font-bold transition shadow-lg shadow-blue-500/20"
                            >
                                {loading ? "Signing in..." : "Sign In"}
                            </button>
                        </form>

                        <div className="mt-10 text-center">
                            <p className="text-base text-slate-600">
                                Don&apos;t have an account?{" "}
                                <button
                                    type="button"
                                    onClick={() => router.push("/register")}
                                    className="font-bold text-blue-600 hover:text-blue-700"
                                >
                                    Create one
                                </button>
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => router.push("/")}
                            className="mt-9 w-full text-base text-slate-500 hover:text-slate-800 font-medium transition"
                        >
                            ← Back to marketplace
                        </button>
                    </div>
                </div>
            </div>
        </main>
    );
}

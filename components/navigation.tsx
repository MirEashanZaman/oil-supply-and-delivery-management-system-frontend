"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, LogOut, ArrowRight, Compass, LayoutDashboard, Download } from "lucide-react";
import { clearUserSession } from "@/lib/session-auth";

const NAV_LINKS = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/faq", label: "FAQ" },
    { href: "/contact", label: "Contact" },
    { href: "/terms", label: "Terms" },
];

export default function Navigation() {
    const router = useRouter();
    const pathname = usePathname();
    const [user, setUser] = useState<any>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [showInstallAction, setShowInstallAction] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem("user");
        if (stored) {
            try {
                setUser(JSON.parse(stored));
            } catch {
                setUser(null);
            }
        }

        const isStandalone =
            window.matchMedia("(display-mode: standalone)").matches ||
            (window.navigator as any).standalone === true;
        setShowInstallAction(!isStandalone);

        const handleInstalled = () => setShowInstallAction(false);
        window.addEventListener("osdms-pwa-installed", handleInstalled);
        return () => window.removeEventListener("osdms-pwa-installed", handleInstalled);
    }, []);

    const handleLogout = () => {
        clearUserSession();
        setUser(null);
        router.push("/login");
    };

    const isActive = (path: string) => pathname === path;

    const allLinks = user ? [...NAV_LINKS, { href: "/dashboard", label: "Dashboard" }] : NAV_LINKS;

    return (
        <motion.nav
            aria-label="Primary site navigation"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[#0F2747] text-white rounded-xl px-3.5 sm:px-4 py-2 my-2.5 sm:my-3 w-full max-w-[1240px] mx-auto border border-[#163860]"
        >
            <div className="flex items-center justify-between gap-2 sm:gap-3 min-h-11">
                <Link href="/" className="flex items-center gap-2.5 text-white font-semibold text-sm sm:text-base group min-h-10">
                    <motion.span
                        whileHover={{ rotate: 12, scale: 1.05 }}
                        transition={{ type: "spring", stiffness: 400, damping: 20 }}
                        className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg sm:rounded-md bg-[#F59E0B] text-[#111827] flex items-center justify-center font-semibold text-xs shrink-0"
                    >
                        <Compass className="w-4 h-4 stroke-[2]" />
                    </motion.span>
                    <span className="font-medium text-sm tracking-tight">OSDMS</span>
                </Link>

                <div className="hidden md:flex items-center gap-1 text-sm relative">
                    {allLinks.map((link) => {
                        const active = isActive(link.href);
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                aria-current={active ? "page" : undefined}
                                className={`relative px-3.5 h-9 inline-flex items-center rounded-lg text-xs font-medium transition-colors z-10 ${
                                    active
                                        ? link.href === "/dashboard"
                                            ? "text-[#111827] font-semibold"
                                            : "text-[#F59E0B]"
                                        : "text-slate-200 hover:text-white"
                                }`}
                            >
                                {active && (
                                    <motion.span
                                        layoutId="navbar-active-pill"
                                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                        className={`absolute inset-0 rounded-lg -z-10 ${
                                            link.href === "/dashboard" ? "bg-[#F59E0B]" : "bg-[#163860]"
                                        }`}
                                    />
                                )}
                                <span>{link.label}</span>
                            </Link>
                        );
                    })}
                </div>

                <div className="flex items-center gap-2">
                    {showInstallAction && (
                        <button
                            type="button"
                            onClick={() => window.dispatchEvent(new CustomEvent("osdms-open-install"))}
                            className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-[#1E4A7D] bg-[#163860] hover:bg-[#1E4A7D] text-white text-xs font-medium transition-colors cursor-pointer"
                            title="Install OSDMS Web App"
                        >
                            <Download className="w-3.5 h-3.5 text-[#F59E0B]" />
                            <span>Install App</span>
                        </button>
                    )}

                    {!user ? (
                        <>
                            <Link
                                href="/login"
                                className="sm:hidden px-3 h-9 inline-flex items-center bg-[#F59E0B] text-[#111827] font-medium rounded-lg text-xs"
                            >
                                Sign in
                            </Link>
                            <div className="hidden sm:flex items-center gap-2.5">
                                <Link
                                    href="/login"
                                    className="px-3 h-9 inline-flex items-center text-slate-200 hover:text-white text-xs font-medium transition-colors"
                                >
                                    Sign in
                                </Link>
                                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                                    <Link
                                        href="/registration"
                                        className="px-3.5 h-9 inline-flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#111827] font-medium rounded-lg text-xs transition-colors"
                                    >
                                        <span>Register</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </motion.div>
                            </div>
                        </>
                    ) : (
                        <>
                            {pathname !== "/dashboard" && (
                                <Link
                                    href="/dashboard"
                                    className="sm:hidden px-3 h-9 inline-flex items-center gap-1.5 bg-[#F59E0B] text-[#111827] font-medium rounded-lg text-xs"
                                >
                                    <LayoutDashboard className="w-3.5 h-3.5" />
                                    <span>Portal</span>
                                </Link>
                            )}
                            <div className="hidden sm:flex items-center gap-3">
                                <span className="text-xs text-slate-300 flex items-center gap-1.5 max-w-[160px] truncate">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                                    <span className="truncate">{user.userName || user.name || "User"}</span>
                                </span>
                                <motion.button
                                    whileTap={{ scale: 0.96 }}
                                    onClick={handleLogout}
                                    className="px-3 h-9 inline-flex items-center gap-1.5 bg-[#163860] hover:bg-[#1E4A7D] text-white font-medium rounded-lg text-xs transition-colors cursor-pointer"
                                >
                                    <LogOut className="w-3.5 h-3.5" />
                                    <span>Sign out</span>
                                </motion.button>
                            </div>
                        </>
                    )}

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        className="md:hidden w-10 h-10 inline-flex items-center justify-center rounded-lg bg-[#163860] text-white hover:bg-[#1E4A7D] transition-colors cursor-pointer"
                        aria-label="Toggle navigation menu"
                        aria-expanded={mobileMenuOpen}
                        aria-controls="mobile-primary-menu"
                    >
                        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        id="mobile-primary-menu"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="md:hidden overflow-hidden"
                    >
                        <div className="pt-3 pb-2 border-t border-[#163860] mt-2 flex flex-col gap-1">
                            {allLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    aria-current={isActive(link.href) ? "page" : undefined}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`px-3.5 min-h-11 flex items-center justify-between rounded-lg text-sm font-medium transition-colors ${
                                        isActive(link.href)
                                            ? "bg-[#163860] text-[#F59E0B]"
                                            : "text-slate-200 hover:bg-[#163860]/50"
                                    }`}
                                >
                                    <span>{link.label}</span>
                                    {isActive(link.href) && (
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                                    )}
                                </Link>
                            ))}

                            <div className="pt-2.5 mt-1 border-t border-[#163860] flex flex-col gap-2">
                                {showInstallAction && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMobileMenuOpen(false);
                                            window.dispatchEvent(new CustomEvent("osdms-open-install"));
                                        }}
                                        className="w-full min-h-11 flex items-center justify-center gap-2 rounded-lg border border-[#1E4A7D] bg-[#163860] text-white font-medium text-sm cursor-pointer"
                                    >
                                        <Download className="w-4 h-4 text-[#F59E0B]" />
                                        <span>Install OSDMS App</span>
                                    </button>
                                )}

                                {!user ? (
                                    <div className="grid grid-cols-2 gap-2">
                                        <Link
                                            href="/login"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="min-h-11 flex items-center justify-center border border-slate-400 text-white font-medium rounded-lg text-sm"
                                        >
                                            Sign in
                                        </Link>
                                        <Link
                                            href="/registration"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="min-h-11 flex items-center justify-center bg-[#F59E0B] text-[#111827] font-medium rounded-lg text-sm"
                                        >
                                            Register
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between pt-1 gap-2">
                                        <span className="text-xs text-slate-300 flex items-center gap-1.5 truncate">
                                            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                            <span className="truncate">{user.userName || user.name || "User"}</span>
                                        </span>
                                        <button
                                            onClick={() => {
                                                setMobileMenuOpen(false);
                                                handleLogout();
                                            }}
                                            className="px-3.5 min-h-10 bg-[#163860] text-white font-medium rounded-lg text-xs inline-flex items-center gap-1.5 shrink-0"
                                        >
                                            <LogOut className="w-3.5 h-3.5" />
                                            <span>Sign out</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.nav>
    );
}

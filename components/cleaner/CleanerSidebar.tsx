"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  Truck,
  DollarSign,
  UserCheck,
  LogOut,
  Sparkles,
  Home,
  Crown,
  Loader2,
} from "lucide-react";
import { io } from "socket.io-client";
import { toast } from "sonner";
import Lenis from "lenis";
import { SwirlLogo } from "@/components/Navbar";
import LogoutConfirmModal from "@/components/dashboard/LogoutConfirmModal";
import {
  fetchCleanerProfileMeAPI,
  toggleCleanerDutyStatusAPI,
  ICleanerProfile,
} from "@/services/cleanerService";
import { fetchMyTeamAssignmentsAPI, fetchAvailableBookingsAPI } from "@/services/teamService";

interface CleanerSidebarProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export default function CleanerSidebar({
  mobileOpen = false,
  setMobileOpen,
}: CleanerSidebarProps) {
  const pathname = usePathname();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isOnDuty, setIsOnDuty] = useState(false);
  const [isTogglingDuty, setIsTogglingDuty] = useState(false);
  const [activeJobsCount, setActiveJobsCount] = useState<number>(0);
  const [availableJobsCount, setAvailableJobsCount] = useState<number>(0);

  const [cleanerProfile, setCleanerProfile] = useState<ICleanerProfile | null>(null);

  const scrollWrapperRef = useRef<HTMLDivElement>(null);
  const scrollContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollWrapperRef.current || !scrollContentRef.current) return;

    const sidebarLenis = new Lenis({
      wrapper: scrollWrapperRef.current,
      content: scrollContentRef.current,
      duration: 0.8,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    let rafId: number;
    function raf(time: number) {
      sidebarLenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      sidebarLenis.destroy();
    };
  }, []);

  const loadDutyProfile = async () => {
    const prof = await fetchCleanerProfileMeAPI();
    if (prof) {
      setCleanerProfile(prof);
      setIsOnDuty(prof.dutyStatus === "ON_DUTY" || prof.dutyStatus === "IN_SERVICE");
    }
  };

  const loadCleanerJobs = async () => {
    try {
      const [assignments, available] = await Promise.all([
        fetchMyTeamAssignmentsAPI(),
        fetchAvailableBookingsAPI(),
      ]);
      if (Array.isArray(assignments)) {
        const active = assignments.filter((item: any) => {
          const st = (item.status || item.booking?.status || "").toUpperCase();
          return st !== "CANCELLED" && st !== "REJECTED";
        }).length;
        setActiveJobsCount(active);
      }
      if (Array.isArray(available)) {
        setAvailableJobsCount(available.length);
      }
    } catch (err) {
      console.error("Error loading cleaner sidebar counts:", err);
    }
  };

  useEffect(() => {
    loadDutyProfile();
    loadCleanerJobs();

    const socketUrl =
      process.env.NEXT_PUBLIC_BASE_URL?.replace("/api/v1", "") ||
      "http://localhost:5000";

    const socket = io(socketUrl, {
      transports: ["websocket", "polling"],
      withCredentials: true,
    });

    socket.on("cleaner_updated", () => {
      loadDutyProfile();
      loadCleanerJobs();
    });

    socket.on("booking_created", () => {
      loadCleanerJobs();
    });

    socket.on("booking_updated", () => {
      loadCleanerJobs();
    });

    socket.on("team_assignment_updated", () => {
      loadCleanerJobs();
    });

    return () => {
      socket.off("cleaner_updated");
      socket.off("booking_created");
      socket.off("booking_updated");
      socket.off("team_assignment_updated");
      socket.disconnect();
    };
  }, []);

  const handleToggleDuty = async () => {
    setIsTogglingDuty(true);
    try {
      const targetStatus = isOnDuty ? "OFF_DUTY" : "ON_DUTY";
      const res = await toggleCleanerDutyStatusAPI(targetStatus);
      if (res?.success && res?.data) {
        const newDuty = res.data.dutyStatus === "ON_DUTY" || res.data.dutyStatus === "IN_SERVICE";
        setIsOnDuty(newDuty);
        toast.success(
          newDuty
            ? "অন-ডিউটি চালু হয়েছে! আপনার নাম স্কোয়াডে অন-ডিউটিতে প্রদর্শিত হচ্ছে।"
            : "ডিউটি বন্ধ করা হয়েছে! সিস্টেমে আপনি এখন অফ-ডিউটিতে আছেন।"
        );
      } else {
        toast.error(res?.message || "ডিউটি স্ট্যাটাস পরিবর্তন করা যায়নি");
      }
    } catch (err: any) {
      console.error("Toggle duty error:", err);
      toast.error(err?.message || "ডিউটি স্ট্যাটাস পরিবর্তন করতে সমস্যা হয়েছে");
    } finally {
      setIsTogglingDuty(false);
    }
  };

  const navItems = [
    {
      name: "Today's Jobs",
      href: "/cleaner",
      icon: Truck,
      badge: activeJobsCount > 0 ? `${activeJobsCount} Active` : "0 Active",
      isUrgent: activeJobsCount > 0,
    },
    { name: "Appointment Notice", href: "/cleaner/appointments", icon: Crown, badge: "NOTICE" },
    {
      name: "Available Jobs",
      href: "/cleaner/available-jobs",
      icon: Sparkles,
      badge: availableJobsCount > 0 ? `${availableJobsCount} New` : "0 New",
    },
    { name: "Assigned Schedule", href: "/cleaner/schedule", icon: CalendarCheck },
    { name: "Earnings & Payouts", href: "/cleaner/earnings", icon: DollarSign },
    { name: "Profile & Settings", href: "/cleaner/profile", icon: UserCheck },
  ];

  const checkIsActive = (href: string) => {
    if (href === "/cleaner") return pathname === "/cleaner";
    return pathname.startsWith(href);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full max-h-screen bg-white border-r border-slate-200 text-slate-800 w-72 p-5 flex-shrink-0 select-none overflow-hidden">
      {/* Brand Header */}
      <div className="flex items-center justify-between pb-5 border-b border-slate-100 flex-shrink-0">
        <Link href="/cleaner" className="flex items-center gap-3 group">
          <SwirlLogo />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-extrabold tracking-tight text-[#0d274c] group-hover:text-[#007eff] transition-colors">
                Cleanix
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                PRO CLEANER
              </span>
            </div>
            <p className="text-sm text-slate-500 font-medium">Field Staff Dispatch Portal</p>
          </div>
        </Link>
      </div>

      {/* Duty Status Quick Switcher Box */}
      <div className="mt-4 p-3.5 rounded-2xl bg-gradient-to-r from-blue-50/80 via-slate-50 to-emerald-50/80 border border-blue-100 space-y-2 flex-shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isOnDuty ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
              }`}
            />
            Duty Status
          </span>
          <button
            type="button"
            disabled={isTogglingDuty}
            onClick={handleToggleDuty}
            className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border transition-all cursor-pointer flex items-center gap-1 ${
              isOnDuty
                ? "bg-emerald-500 text-white border-emerald-600"
                : "bg-slate-200 text-slate-700 border-slate-300"
            } disabled:opacity-50`}
          >
            {isTogglingDuty && <Loader2 className="w-3 h-3 animate-spin" />}
            <span>{isOnDuty ? "ONLINE / ON-DUTY" : "OFFLINE"}</span>
          </button>
        </div>
        <p className="text-xs text-slate-500 font-medium leading-snug">
          {cleanerProfile?.coverageArea && cleanerProfile.coverageArea.length > 0
            ? `Coverage: ${cleanerProfile.coverageArea.slice(0, 3).join(", ")}`
            : "Cleanix Field Operations Staff"}
        </p>
      </div>

      {/* Navigation Links with Lenis Smooth Scrolling */}
      <div
        ref={scrollWrapperRef}
        data-lenis-prevent="true"
        data-lenis-prevent-wheel="true"
        data-lenis-prevent-touch="true"
        className="flex-1 min-h-0 overflow-y-auto py-4 pr-1 mt-2 overscroll-contain select-none"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "#cbd5e1 transparent",
        }}
      >
        <div ref={scrollContentRef} className="space-y-1.5 pb-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = checkIsActive(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileOpen && setMobileOpen(false)}
                className={`group flex items-center justify-between px-3.5 py-3 rounded-xl transition-all duration-200 text-sm font-semibold ${
                  isActive
                    ? "bg-[#007eff] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-5 h-5 transition-transform group-hover:scale-110 ${
                      isActive ? "text-white" : "text-slate-400 group-hover:text-blue-600"
                    }`}
                  />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-blue-100 text-blue-700 border border-blue-200"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Footer Actions */}
      <div className="mt-auto pt-4 border-t border-slate-100 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-3.5 h-3.5 text-slate-500" />
            <span>Main Website</span>
          </Link>
          <button
            type="button"
            onClick={() => setIsLogoutModalOpen(true)}
            title="Log out"
            className="p-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Logout Modal */}
      <LogoutConfirmModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        title="Confirm Staff Log Out"
        description="Are you sure you want to log out of your Cleanix Cleaner portal? You will need to log back in to access your jobs and duty tracker."
        onConfirm={() => {
          toast.success("লগআউট সফল হয়েছে!");
        }}
      />
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block h-screen sticky top-0 z-40">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop & Sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setMobileOpen && setMobileOpen(false)}
          />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}

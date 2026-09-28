import { getAuthToken } from "@/utils/cookie";

const getBaseUrl = () => process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api/v1";

const getHeaders = () => {
  const token = getAuthToken();
  return {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "",
  };
};

export type TCleanerStatus = "PENDING_APPROVAL" | "APPROVED" | "BLOCKED";
export type TDutyStatus = "ON_DUTY" | "OFF_DUTY" | "IN_SERVICE";

export interface ICleanerDashboardStats {
  totalJobsCount: number;
  completedCount: number;
  totalEstimatedEarnings: number;
  totalEarnedWallet: number;
  pendingEstimatedEarnings: number;
  ratingValue: string;
  totalReviewsCount: number;
}

export interface ICleanerProfile {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  dob?: string;
  gender?: "Male" | "Female" | "Other";
  nidNumber?: string;
  status: TCleanerStatus;
  dutyStatus: TDutyStatus;
  dutyStartedAt?: string | null;
  dutyEndedAt?: string | null;
  totalDutyMinutes: number;
  isApproved: boolean;
  isAvailable: boolean;
  rating: number;
  totalJobsDone: number;
  totalEarnings: number;
  coverageArea?: string[];
  createdAt?: string;
  dashboardStats?: ICleanerDashboardStats;
}

export const mapCleanerProfile = (c: any): ICleanerProfile => ({
  id: c._id || c.id || "",
  userId: c.user?._id || c.user?.id || c.user || "",
  name: c.user?.name || c.name || "Cleaner Staff",
  email: c.user?.email || c.email || "N/A",
  phone: c.user?.phone || c.phone || "N/A",
  avatar: c.avatar || c.user?.avatar || "",
  dob: c.dob || "N/A",
  gender: c.gender || "Male",
  nidNumber: c.nidNumber || "N/A",
  status: (c.status || "PENDING_APPROVAL") as TCleanerStatus,
  dutyStatus: (c.dutyStatus || "OFF_DUTY") as TDutyStatus,
  dutyStartedAt: c.dutyStartedAt || null,
  dutyEndedAt: c.dutyEndedAt || null,
  totalDutyMinutes: c.totalDutyMinutes ?? 0,
  isApproved: c.isApproved ?? false,
  isAvailable: c.isAvailable ?? false,
  rating: c.rating ?? 0,
  totalJobsDone: c.totalJobsDone ?? 0,
  totalEarnings: c.totalEarnings ?? 0,
  coverageArea: Array.isArray(c.coverageArea) ? c.coverageArea : [],
  createdAt: c.createdAt || new Date().toISOString(),
  dashboardStats: c.dashboardStats || {
    totalJobsCount: c.totalJobsDone ?? 0,
    completedCount: c.totalJobsDone ?? 0,
    totalEstimatedEarnings: c.totalEarnings ?? 0,
    totalEarnedWallet: c.totalEarnings ?? 0,
    pendingEstimatedEarnings: 0,
    ratingValue: c.rating && c.totalJobsDone > 0 ? Number(c.rating).toFixed(1) : "0.0",
    totalReviewsCount: 0,
  },
});

export const fetchAllCleanersAPI = async (statusQuery?: string): Promise<ICleanerProfile[]> => {
  try {
    const baseUrl = getBaseUrl();
    const url = statusQuery ? `${baseUrl}/cleaners?status=${statusQuery}` : `${baseUrl}/cleaners`;
    const res = await fetch(url, {
      method: "GET",
      headers: getHeaders(),
      cache: "no-store",
    });
    const data = await res.json();
    if (data?.success && Array.isArray(data?.data)) {
      return data.data.map(mapCleanerProfile);
    }
    return [];
  } catch (error) {
    console.error("Error in fetchAllCleanersAPI:", error);
    return [];
  }
};

export const fetchCleanerProfileMeAPI = async (): Promise<ICleanerProfile | null> => {
  try {
    const baseUrl = getBaseUrl();
    const res = await fetch(`${baseUrl}/cleaners/profile/me`, {
      method: "GET",
      headers: getHeaders(),
      cache: "no-store",
    });
    const data = await res.json();
    if (data?.success && data?.data) {
      return mapCleanerProfile(data.data);
    }
    return null;
  } catch (error) {
    console.error("Error in fetchCleanerProfileMeAPI:", error);
    return null;
  }
};

export const toggleCleanerDutyStatusAPI = async (dutyStatus?: TDutyStatus) => {
  const baseUrl = getBaseUrl();
  const res = await fetch(`${baseUrl}/cleaners/toggle-duty`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify(dutyStatus ? { dutyStatus } : {}),
  });
  return res.json();
};

export const updateCleanerApprovalAPI = async (
  cleanerId: string,
  payload: { status: TCleanerStatus; isApproved: boolean }
) => {
  const baseUrl = getBaseUrl();
  const res = await fetch(`${baseUrl}/cleaners/${cleanerId}/approval`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return res.json();
};

export const updateCleanerProfileMeAPI = async (payload: {
  name?: string;
  phone?: string;
  avatar?: string | null;
}) => {
  try {
    const baseUrl = getBaseUrl();
    const res = await fetch(`${baseUrl}/cleaners/profile/me`, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    return await res.json();
  } catch (error) {
    console.error("Error in updateCleanerProfileMeAPI:", error);
    return { success: false, message: "Network or server error updating cleaner profile." };
  }
};


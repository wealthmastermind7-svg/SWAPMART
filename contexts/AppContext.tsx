import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type ItemCategory = "books" | "uniforms" | "both";

export interface ListingItem {
  id: string;
  title: string;
  category: "books" | "uniforms";
  condition: string;
  description: string;
  imageUri?: string;
  size?: string;
  author?: string;
  grade?: string;
  location: string;
  createdAt: string;
  views: number;
  requests: number;
  status: "active" | "pending" | "completed";
}

export interface SwapRequest {
  id: string;
  itemId: string;
  itemTitle: string;
  itemImage?: string;
  otherUserId: string;
  otherUserName: string;
  otherUserAvatar?: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  createdAt: string;
  message?: string;
}

export interface WishlistItem {
  id: string;
  title: string;
  category: "books" | "uniforms";
  grade?: string;
  size?: string;
  createdAt: string;
}

interface AppContextValue {
  hasCompletedOnboarding: boolean;
  setHasCompletedOnboarding: (v: boolean) => void;
  userName: string;
  setUserName: (name: string) => void;
  wishlistType: ItemCategory;
  setWishlistType: (t: ItemCategory) => void;
  shareType: ItemCategory;
  setShareType: (t: ItemCategory) => void;
  myListings: ListingItem[];
  addListing: (item: Omit<ListingItem, "id" | "createdAt" | "views" | "requests" | "status">) => void;
  removeListing: (id: string) => void;
  swapRequests: SwapRequest[];
  wishlist: WishlistItem[];
  addToWishlist: (item: Omit<WishlistItem, "id" | "createdAt">) => void;
  removeFromWishlist: (id: string) => void;
  isLoading: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

const MOCK_LISTINGS: ListingItem[] = [
  {
    id: "1",
    title: "Navy Blazer",
    category: "uniforms",
    condition: "Excellent",
    description: "Classic navy school blazer in excellent condition, barely worn.",
    location: "North London, UK",
    size: "Large",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    views: 24,
    requests: 3,
    status: "active",
  },
  {
    id: "2",
    title: "Math Grade 10",
    category: "books",
    condition: "Good",
    description: "Pearson Oxford Edition Mathematics textbook for Grade 10.",
    location: "Cambridge, UK",
    author: "Pearson",
    grade: "Grade 10",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    views: 10,
    requests: 0,
    status: "active",
  },
  {
    id: "3",
    title: "White Polo Shirt",
    category: "uniforms",
    condition: "Good",
    description: "White school polo shirt, used for 1 year.",
    location: "Oxford, UK",
    size: "Medium",
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    views: 5,
    requests: 0,
    status: "active",
  },
  {
    id: "4",
    title: "History Atlas 2023",
    category: "books",
    condition: "New",
    description: "World History Atlas 2023 Edition, brand new, never used.",
    location: "Manchester, UK",
    grade: "Grade 11",
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    views: 8,
    requests: 5,
    status: "active",
  },
];

const MOCK_SWAPS: SwapRequest[] = [
  {
    id: "s1",
    itemId: "1",
    itemTitle: "Chemistry 101 Textbook",
    otherUserId: "u1",
    otherUserName: "Sarah J.",
    status: "pending",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    message: "Hi! I'd love to swap my navy blazer for your Chemistry textbook.",
  },
  {
    id: "s2",
    itemId: "2",
    itemTitle: "Navy School Blazer - L",
    otherUserId: "u2",
    otherUserName: "Marcus T.",
    status: "confirmed",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    message: "Confirmed swap for the blazer!",
  },
  {
    id: "s3",
    itemId: "3",
    itemTitle: "Calculus Vol. 2",
    otherUserId: "u3",
    otherUserName: "Emily R.",
    status: "completed",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: "s4",
    itemId: "4",
    itemTitle: "Cotton Polo Shirt (Pack of 3)",
    otherUserId: "u4",
    otherUserName: "Liam W.",
    status: "completed",
    createdAt: new Date(Date.now() - 86400000 * 9).toISOString(),
  },
];

const MOCK_WISHLIST: WishlistItem[] = [
  { id: "w1", title: "Chemistry Textbook Gr.9", category: "books", grade: "Grade 9", createdAt: new Date().toISOString() },
  { id: "w2", title: "PE Kit Size M", category: "uniforms", size: "Medium", createdAt: new Date().toISOString() },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboardingState] = useState(false);
  const [userName, setUserNameState] = useState("");
  const [wishlistType, setWishlistTypeState] = useState<ItemCategory>("both");
  const [shareType, setShareTypeState] = useState<ItemCategory>("both");
  const [myListings, setMyListings] = useState<ListingItem[]>(MOCK_LISTINGS);
  const [swapRequests] = useState<SwapRequest[]>(MOCK_SWAPS);
  const [wishlist, setWishlist] = useState<WishlistItem[]>(MOCK_WISHLIST);

  useEffect(() => {
    const load = async () => {
      try {
        const [onboarded, name, wType, sType] = await Promise.all([
          AsyncStorage.getItem("onboarded"),
          AsyncStorage.getItem("userName"),
          AsyncStorage.getItem("wishlistType"),
          AsyncStorage.getItem("shareType"),
        ]);
        if (onboarded === "true") setHasCompletedOnboardingState(true);
        if (name) setUserNameState(name);
        if (wType) setWishlistTypeState(wType as ItemCategory);
        if (sType) setShareTypeState(sType as ItemCategory);
      } catch (_) {}
      setIsLoading(false);
    };
    load();
  }, []);

  const setHasCompletedOnboarding = async (v: boolean) => {
    setHasCompletedOnboardingState(v);
    await AsyncStorage.setItem("onboarded", v ? "true" : "false");
  };

  const setUserName = async (name: string) => {
    setUserNameState(name);
    await AsyncStorage.setItem("userName", name);
  };

  const setWishlistType = async (t: ItemCategory) => {
    setWishlistTypeState(t);
    await AsyncStorage.setItem("wishlistType", t);
  };

  const setShareType = async (t: ItemCategory) => {
    setShareTypeState(t);
    await AsyncStorage.setItem("shareType", t);
  };

  const addListing = (item: Omit<ListingItem, "id" | "createdAt" | "views" | "requests" | "status">) => {
    const newItem: ListingItem = {
      ...item,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      views: 0,
      requests: 0,
      status: "active",
    };
    setMyListings((prev) => [newItem, ...prev]);
  };

  const removeListing = (id: string) => {
    setMyListings((prev) => prev.filter((item) => item.id !== id));
  };

  const addToWishlist = (item: Omit<WishlistItem, "id" | "createdAt">) => {
    const newItem: WishlistItem = {
      ...item,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    setWishlist((prev) => [newItem, ...prev]);
  };

  const removeFromWishlist = (id: string) => {
    setWishlist((prev) => prev.filter((item) => item.id !== id));
  };

  const value = useMemo(
    () => ({
      hasCompletedOnboarding,
      setHasCompletedOnboarding,
      userName,
      setUserName,
      wishlistType,
      setWishlistType,
      shareType,
      setShareType,
      myListings,
      addListing,
      removeListing,
      swapRequests,
      wishlist,
      addToWishlist,
      removeFromWishlist,
      isLoading,
    }),
    [hasCompletedOnboarding, userName, wishlistType, shareType, myListings, swapRequests, wishlist, isLoading]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

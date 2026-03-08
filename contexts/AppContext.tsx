import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, ReactNode } from "react";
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

export interface ChatMessage {
  id: string;
  swapId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: string;
}

export interface CommunityRequest {
  id: string;
  title: string;
  category: "books" | "uniforms";
  notes: string;
  createdAt: string;
}

export interface DiscoverItem {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  tag?: string;
  wide?: boolean;
  color: string;
  category: "books" | "uniforms";
  condition: string;
  description: string;
  views: number;
  requests: number;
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
  addSwapRequest: (req: Omit<SwapRequest, "id" | "createdAt">) => void;
  updateSwapStatus: (id: string, status: SwapRequest["status"]) => void;
  wishlist: WishlistItem[];
  addToWishlist: (item: Omit<WishlistItem, "id" | "createdAt">) => void;
  removeFromWishlist: (id: string) => void;
  messages: ChatMessage[];
  sendMessage: (swapId: string, text: string) => void;
  getMessagesForSwap: (swapId: string) => ChatMessage[];
  discoverItems: DiscoverItem[];
  communityRequests: CommunityRequest[];
  addCommunityRequest: (req: Omit<CommunityRequest, "id" | "createdAt">) => void;
  isLoading: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

const genId = () => Date.now().toString() + Math.random().toString(36).substr(2, 9);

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

const MOCK_MESSAGES: ChatMessage[] = [
  { id: "m1", swapId: "s1", senderId: "u1", senderName: "Sarah J.", text: "Hi! I'd love to swap my navy blazer for your Chemistry textbook.", createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: "m2", swapId: "s1", senderId: "me", senderName: "Me", text: "Sounds great! What condition is it in?", createdAt: new Date(Date.now() - 82800000).toISOString() },
  { id: "m3", swapId: "s1", senderId: "u1", senderName: "Sarah J.", text: "It's in excellent condition, barely used. I can send photos if you'd like.", createdAt: new Date(Date.now() - 79200000).toISOString() },
  { id: "m4", swapId: "s2", senderId: "u2", senderName: "Marcus T.", text: "Hey! I saw your listing for the blazer. Would love to swap.", createdAt: new Date(Date.now() - 172800000).toISOString() },
  { id: "m5", swapId: "s2", senderId: "me", senderName: "Me", text: "Sure! When can you meet for the exchange?", createdAt: new Date(Date.now() - 169200000).toISOString() },
  { id: "m6", swapId: "s2", senderId: "u2", senderName: "Marcus T.", text: "How about this Saturday at the school?", createdAt: new Date(Date.now() - 165600000).toISOString() },
];

const DISCOVER_ITEMS: DiscoverItem[] = [
  {
    id: "d1",
    title: "Primary School Blazer",
    subtitle: "Grade A \u2022 Size 8",
    location: "North London, UK",
    tag: "NEARBY",
    wide: true,
    color: "#D4E6E5",
    category: "uniforms",
    condition: "Excellent",
    description: "Primary school blazer in excellent condition. Size 8, navy blue with school crest.",
    views: 34,
    requests: 5,
  },
  {
    id: "d2",
    title: "Physics Textbook",
    subtitle: "New condition",
    location: "Cambridge, UK",
    color: "#E8D5C4",
    category: "books",
    condition: "New",
    description: "Physics textbook for GCSE level. Brand new, never used. Covers all exam topics.",
    views: 18,
    requests: 2,
  },
  {
    id: "d3",
    title: "Navy Cardigan",
    subtitle: "Good condition",
    location: "Oxford, UK",
    color: "#C4D4E8",
    category: "uniforms",
    condition: "Good",
    description: "Navy blue school cardigan in good condition. Size Medium, suitable for ages 11-13.",
    views: 12,
    requests: 1,
  },
  {
    id: "d4",
    title: "Hardback Novels",
    subtitle: "Set of 5",
    location: "Cambridge Area",
    color: "#D5E8C4",
    category: "books",
    condition: "Good",
    description: "Set of 5 classic novels in hardback. Great for school reading lists.",
    views: 22,
    requests: 3,
  },
  {
    id: "d5",
    title: "Art Supplies",
    subtitle: "Complete set",
    location: "Oxford Area",
    color: "#E8E4C4",
    category: "books",
    condition: "Like New",
    description: "Complete art supplies set including pencils, paints, brushes, and sketchpad.",
    views: 15,
    requests: 4,
  },
  {
    id: "d6",
    title: "Science Kit Gr.8",
    subtitle: "Like new",
    location: "Leeds, UK",
    color: "#E8C4D5",
    category: "books",
    condition: "Like New",
    description: "Science experiment kit for Grade 8. All components included, barely used.",
    views: 9,
    requests: 0,
  },
  {
    id: "d7",
    title: "PE Kit Blue",
    subtitle: "Size S",
    location: "Bristol, UK",
    color: "#C4E8E1",
    category: "uniforms",
    condition: "Good",
    description: "Blue PE kit including shorts and t-shirt. Size Small, clean and in good condition.",
    views: 7,
    requests: 1,
  },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboardingState] = useState(false);
  const [userName, setUserNameState] = useState("");
  const [wishlistType, setWishlistTypeState] = useState<ItemCategory>("both");
  const [shareType, setShareTypeState] = useState<ItemCategory>("both");
  const [myListings, setMyListings] = useState<ListingItem[]>(MOCK_LISTINGS);
  const [swapRequests, setSwapRequests] = useState<SwapRequest[]>(MOCK_SWAPS);
  const [wishlist, setWishlist] = useState<WishlistItem[]>(MOCK_WISHLIST);
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_MESSAGES);
  const [discoverItems] = useState<DiscoverItem[]>(DISCOVER_ITEMS);
  const [communityRequests, setCommunityRequests] = useState<CommunityRequest[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [onboarded, name, wType, sType, savedListings, savedWishlist, savedSwaps, savedMsgs] = await Promise.all([
          AsyncStorage.getItem("onboarded"),
          AsyncStorage.getItem("userName"),
          AsyncStorage.getItem("wishlistType"),
          AsyncStorage.getItem("shareType"),
          AsyncStorage.getItem("myListings"),
          AsyncStorage.getItem("wishlist"),
          AsyncStorage.getItem("swapRequests"),
          AsyncStorage.getItem("messages"),
        ]);
        if (onboarded === "true") setHasCompletedOnboardingState(true);
        if (name) setUserNameState(name);
        if (wType) setWishlistTypeState(wType as ItemCategory);
        if (sType) setShareTypeState(sType as ItemCategory);
        if (savedListings) setMyListings(JSON.parse(savedListings));
        if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
        if (savedSwaps) setSwapRequests(JSON.parse(savedSwaps));
        if (savedMsgs) setMessages(JSON.parse(savedMsgs));
      } catch (_) {}
      setIsLoading(false);
    };
    load();
  }, []);

  const persistListings = useCallback((items: ListingItem[]) => {
    AsyncStorage.setItem("myListings", JSON.stringify(items)).catch(() => {});
  }, []);

  const persistWishlist = useCallback((items: WishlistItem[]) => {
    AsyncStorage.setItem("wishlist", JSON.stringify(items)).catch(() => {});
  }, []);

  const persistSwaps = useCallback((items: SwapRequest[]) => {
    AsyncStorage.setItem("swapRequests", JSON.stringify(items)).catch(() => {});
  }, []);

  const persistMessages = useCallback((items: ChatMessage[]) => {
    AsyncStorage.setItem("messages", JSON.stringify(items)).catch(() => {});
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

  const addListing = useCallback((item: Omit<ListingItem, "id" | "createdAt" | "views" | "requests" | "status">) => {
    const newItem: ListingItem = {
      ...item,
      id: genId(),
      createdAt: new Date().toISOString(),
      views: 0,
      requests: 0,
      status: "active",
    };
    setMyListings((prev) => {
      const updated = [newItem, ...prev];
      persistListings(updated);
      return updated;
    });
  }, [persistListings]);

  const removeListing = useCallback((id: string) => {
    setMyListings((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      persistListings(updated);
      return updated;
    });
  }, [persistListings]);

  const addSwapRequest = useCallback((req: Omit<SwapRequest, "id" | "createdAt">) => {
    const newReq: SwapRequest = {
      ...req,
      id: genId(),
      createdAt: new Date().toISOString(),
    };
    setSwapRequests((prev) => {
      const updated = [newReq, ...prev];
      persistSwaps(updated);
      return updated;
    });
  }, [persistSwaps]);

  const updateSwapStatus = useCallback((id: string, status: SwapRequest["status"]) => {
    setSwapRequests((prev) => {
      const updated = prev.map((s) => (s.id === id ? { ...s, status } : s));
      persistSwaps(updated);
      return updated;
    });
  }, [persistSwaps]);

  const addToWishlist = useCallback((item: Omit<WishlistItem, "id" | "createdAt">) => {
    const newItem: WishlistItem = {
      ...item,
      id: genId(),
      createdAt: new Date().toISOString(),
    };
    setWishlist((prev) => {
      const updated = [newItem, ...prev];
      persistWishlist(updated);
      return updated;
    });
  }, [persistWishlist]);

  const removeFromWishlist = useCallback((id: string) => {
    setWishlist((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      persistWishlist(updated);
      return updated;
    });
  }, [persistWishlist]);

  const sendMessage = useCallback((swapId: string, text: string) => {
    const newMsg: ChatMessage = {
      id: genId(),
      swapId,
      senderId: "me",
      senderName: "Me",
      text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => {
      const updated = [...prev, newMsg];
      persistMessages(updated);
      return updated;
    });
  }, [persistMessages]);

  const getMessagesForSwap = useCallback((swapId: string) => {
    return messages.filter((m) => m.swapId === swapId);
  }, [messages]);

  const addCommunityRequest = useCallback((req: Omit<CommunityRequest, "id" | "createdAt">) => {
    const newReq: CommunityRequest = {
      ...req,
      id: genId(),
      createdAt: new Date().toISOString(),
    };
    setCommunityRequests((prev) => [newReq, ...prev]);
  }, []);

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
      addSwapRequest,
      updateSwapStatus,
      wishlist,
      addToWishlist,
      removeFromWishlist,
      messages,
      sendMessage,
      getMessagesForSwap,
      discoverItems,
      communityRequests,
      addCommunityRequest,
      isLoading,
    }),
    [hasCompletedOnboarding, userName, wishlistType, shareType, myListings, swapRequests, wishlist, messages, discoverItems, communityRequests, isLoading, addListing, removeListing, addSwapRequest, updateSwapStatus, addToWishlist, removeFromWishlist, sendMessage, getMessagesForSwap, addCommunityRequest]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

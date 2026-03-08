import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import * as Haptics from "expo-haptics";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type VaultTab = "listings" | "wishlist";
type SortMode = "newest" | "popular" | "alpha";

const ITEM_COLORS = ["#D4E6E5", "#E8D5C4", "#C4D4E8", "#D5E8C4", "#E8E4C4", "#E8C4D5", "#C4E8E1"];

export default function VaultScreen() {
  const insets = useSafeAreaInsets();
  const { myListings, wishlist, removeListing, removeFromWishlist, userName } = useApp();
  const [activeTab, setActiveTab] = useState<VaultTab>("listings");
  const [sortMode, setSortMode] = useState<SortMode>("newest");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const activeListings = myListings.filter((l) => l.status === "active");

  const sortedListings = [...activeListings].sort((a, b) => {
    if (sortMode === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortMode === "popular") return (b.requests + b.views) - (a.requests + a.views);
    if (sortMode === "alpha") return a.title.localeCompare(b.title);
    return 0;
  });

  const handleDeleteListing = (id: string) => {
    Alert.alert("Remove Listing", "Are you sure you want to remove this listing?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          removeListing(id);
        },
      },
    ]);
  };

  const handleDeleteWishlist = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    removeFromWishlist(id);
  };

  const handleSort = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const modes: SortMode[] = ["newest", "popular", "alpha"];
    const labels = ["Newest First", "Most Popular", "A-Z"];
    Alert.alert("Sort By", "Choose sort order", [
      ...modes.map((mode, i) => ({
        text: labels[i] + (sortMode === mode ? " (current)" : ""),
        onPress: () => setSortMode(mode),
      })),
      { text: "Cancel", style: "cancel" as const },
    ]);
  };

  const handleNotifications = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert("Notifications", "You have no new notifications.", [{ text: "OK" }]);
  };

  const handleItemPress = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/item-detail", params: { id, source: "vault" } });
  };

  const renderListingCard = (item: typeof myListings[0], index: number) => {
    const cardColor = ITEM_COLORS[index % ITEM_COLORS.length];

    return (
      <TouchableOpacity
        key={item.id}
        style={styles.gridCard}
        activeOpacity={0.85}
        onLongPress={() => handleDeleteListing(item.id)}
        onPress={() => handleItemPress(item.id)}
      >
        <View style={[styles.cardImage, { backgroundColor: cardColor }]}>
          {item.requests > 0 && (
            <View style={styles.requestBadge}>
              <Text style={styles.requestBadgeText}>{item.requests} {item.requests === 1 ? "Request" : "Requests"}</Text>
            </View>
          )}
          {item.requests === 0 && (
            <View style={[styles.requestBadge, styles.viewBadge]}>
              <Text style={[styles.requestBadgeText]}>{item.views} Views</Text>
            </View>
          )}
          <View style={styles.cardImageIcon}>
            {item.category === "books" ? (
              <Ionicons name="book-outline" size={32} color={`${Colors.primary}80`} />
            ) : (
              <MaterialCommunityIcons name="tshirt-crew-outline" size={32} color={`${Colors.primary}80`} />
            )}
          </View>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.cardMeta} numberOfLines={1}>
            {item.category === "uniforms"
              ? `Size: ${item.size || "\u2014"} \u2022 ${item.condition}`
              : `${item.author || "\u2014"} \u2022 ${item.condition}`}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderWishlistItem = (item: typeof wishlist[0], index: number) => {
    const cardColor = ITEM_COLORS[index % ITEM_COLORS.length];

    return (
      <View key={item.id} style={styles.wishlistItem}>
        <View style={[styles.wishlistIcon, { backgroundColor: cardColor }]}>
          {item.category === "books" ? (
            <Ionicons name="book-outline" size={20} color={Colors.primary} />
          ) : (
            <MaterialCommunityIcons name="tshirt-crew-outline" size={20} color={Colors.primary} />
          )}
        </View>
        <View style={styles.wishlistInfo}>
          <Text style={styles.wishlistTitle}>{item.title}</Text>
          <Text style={styles.wishlistMeta}>
            {item.category === "uniforms" ? `Size: ${item.size || "Any"}` : `${item.grade || "Any grade"}`}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.wishlistDelete}
          onPress={() => handleDeleteWishlist(item.id)}
        >
          <Ionicons name="close" size={16} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerAvatar}>
            <Ionicons name="person-outline" size={18} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.headerTitle}>My Vault</Text>
            <Text style={styles.headerSubtitle}>Inventory & Wishlist</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.notifBtn}
          onPress={handleNotifications}
        >
          <Ionicons name="notifications-outline" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.segmentContainer}>
        <View style={styles.segment}>
          {(["listings", "wishlist"] as VaultTab[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.segmentBtn, activeTab === tab && styles.segmentBtnActive]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setActiveTab(tab);
              }}
            >
              <Text style={[styles.segmentBtnText, activeTab === tab && styles.segmentBtnTextActive]}>
                {tab === "listings" ? "MY LISTINGS" : "MY WISHLIST"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {activeTab === "listings" ? (
          <View style={styles.content}>
            <View style={styles.listingHeader}>
              <Text style={styles.listingCount}>
                Active Listings ({sortedListings.length})
              </Text>
              <TouchableOpacity style={styles.sortBtn} onPress={handleSort}>
                <Text style={styles.sortBtnText}>Sort</Text>
                <Ionicons name="chevron-down" size={14} color={Colors.primary} />
              </TouchableOpacity>
            </View>

            {sortedListings.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="archive-outline" size={48} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>No listings yet</Text>
                <Text style={styles.emptySubtitle}>Add your first item to start swapping</Text>
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() => router.push("/create-listing")}
                  activeOpacity={0.85}
                >
                  <Text style={styles.emptyBtnText}>Create Listing</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.grid}>
                {sortedListings.map((item, i) => renderListingCard(item, i))}
              </View>
            )}
          </View>
        ) : (
          <View style={styles.content}>
            <View style={styles.listingHeader}>
              <Text style={styles.listingCount}>
                Wanted Items ({wishlist.length})
              </Text>
            </View>

            {wishlist.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="heart-outline" size={48} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>Wishlist is empty</Text>
                <Text style={styles.emptySubtitle}>Add items you're looking for</Text>
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() => router.push("/add-wishlist")}
                  activeOpacity={0.85}
                >
                  <Text style={styles.emptyBtnText}>Add Item</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.wishlistList}>
                {wishlist.map((item, i) => renderWishlistItem(item, i))}
              </View>
            )}

            <TouchableOpacity
              style={styles.addWishlistBtn}
              activeOpacity={0.85}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.push("/add-wishlist");
              }}
            >
              <Ionicons name="add" size={20} color={Colors.primary} />
              <Text style={styles.addWishlistBtnText}>Add to Wishlist</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 140 }} />
      </ScrollView>

      <View style={[styles.fab, { bottom: Platform.OS === "web" ? 100 : 80 + insets.bottom }]}>
        <TouchableOpacity
          style={styles.fabButton}
          activeOpacity={0.85}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/create-listing");
          }}
        >
          <Ionicons name="add" size={20} color={Colors.primary} />
          <Text style={styles.fabText}>List New Item</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const CARD_WIDTH = (SCREEN_WIDTH - 44) / 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Colors.primary}15`,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: `${Colors.primary}25`,
  },
  headerTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 20,
    color: Colors.text,
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 12,
    color: Colors.primary,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  segmentContainer: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 12,
  },
  segment: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 20,
  },
  segmentBtnActive: {
    backgroundColor: Colors.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  segmentBtnText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 11,
    color: Colors.textMuted,
    letterSpacing: 0.8,
  },
  segmentBtnTextActive: {
    color: Colors.primary,
  },
  content: {
    paddingHorizontal: 16,
  },
  listingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
    marginBottom: 12,
    marginTop: 4,
  },
  listingCount: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 12,
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  sortBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  sortBtnText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 12,
    color: Colors.primary,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  gridCard: {
    width: CARD_WIDTH,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cardImage: {
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  cardImageIcon: {
    opacity: 0.8,
  },
  requestBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    zIndex: 1,
  },
  viewBadge: {
    backgroundColor: `${Colors.primary}CC`,
  },
  requestBadgeText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 9,
    color: Colors.white,
  },
  cardInfo: {
    padding: 10,
  },
  cardTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 13,
    color: Colors.text,
    marginBottom: 2,
  },
  cardMeta: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 10,
    color: Colors.textSecondary,
  },
  wishlistList: {
    gap: 8,
  },
  wishlistItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  wishlistIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  wishlistInfo: { flex: 1 },
  wishlistTitle: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 14,
    color: Colors.text,
    marginBottom: 2,
  },
  wishlistMeta: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
  },
  wishlistDelete: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: `${Colors.textMuted}20`,
    alignItems: "center",
    justifyContent: "center",
  },
  addWishlistBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: "dashed",
  },
  addWishlistBtnText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 14,
    color: Colors.primary,
  },
  fab: {
    position: "absolute",
    alignSelf: "center",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  fabButton: {
    backgroundColor: Colors.white,
    borderRadius: 26,
    paddingHorizontal: 22,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  fabText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: Colors.primary,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 8,
  },
  emptyTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 17,
    color: Colors.text,
    marginTop: 8,
  },
  emptySubtitle: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: "center",
  },
  emptyBtn: {
    marginTop: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: Colors.primary,
  },
  emptyBtnText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: Colors.white,
  },
});

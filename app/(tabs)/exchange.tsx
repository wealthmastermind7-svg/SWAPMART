import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import * as Haptics from "expo-haptics";

type Tab = "active" | "history";

const STATUS_CONFIG = {
  pending: { color: "#D97706", bg: "#FEF3C7", label: "Pending", dot: "#D97706" },
  confirmed: { color: "#059669", bg: "#D1FAE5", label: "Confirmed", dot: "#10B981" },
  completed: { color: "#10B981", bg: "#D1FAE5", label: "Completed", dot: "#10B981" },
  cancelled: { color: "#EF4444", bg: "#FEE2E2", label: "Cancelled", dot: "#EF4444" },
};

const ITEM_COLORS = ["#D4E6E5", "#E8D5C4", "#C4D4E8", "#D5E8C4", "#E8E4C4"];

export default function ExchangeScreen() {
  const insets = useSafeAreaInsets();
  const { swapRequests, updateSwapStatus } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>("active");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const activeSwaps = swapRequests.filter((s) => s.status === "pending" || s.status === "confirmed");
  const historySwaps = swapRequests.filter((s) => s.status === "completed" || s.status === "cancelled");

  const handleMessage = (swap: typeof swapRequests[0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/chat",
      params: { swapId: swap.id, otherName: swap.otherUserName },
    });
  };

  const handleConfirmPickup = (swap: typeof swapRequests[0]) => {
    Alert.alert(
      "Confirm Pickup",
      `Mark "${swap.itemTitle}" as picked up and complete this swap?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            updateSwapStatus(swap.id, "completed");
            Alert.alert("Swap Complete!", "This exchange has been marked as completed.");
          },
        },
      ]
    );
  };

  const handleCancelSwap = (swap: typeof swapRequests[0]) => {
    Alert.alert(
      "Cancel Swap",
      `Are you sure you want to cancel the swap for "${swap.itemTitle}"?`,
      [
        { text: "Keep", style: "cancel" },
        {
          text: "Cancel Swap",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            updateSwapStatus(swap.id, "cancelled");
          },
        },
      ]
    );
  };

  const renderActiveCard = (swap: typeof swapRequests[0], index: number) => {
    const config = STATUS_CONFIG[swap.status as keyof typeof STATUS_CONFIG];
    const cardColor = ITEM_COLORS[index % ITEM_COLORS.length];
    const daysAgo = Math.floor((Date.now() - new Date(swap.createdAt).getTime()) / 86400000);

    return (
      <View key={swap.id} style={styles.activeCard}>
        <View style={styles.activeCardTop}>
          <View style={styles.activeCardLeft}>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: config.dot }]} />
              <Text style={[styles.statusLabel, { color: config.color }]}>{config.label}</Text>
            </View>
            <Text style={styles.activeCardTitle}>{swap.itemTitle}</Text>
            <View style={styles.userRow}>
              <View style={[styles.userAvatar, { backgroundColor: `${Colors.primary}30` }]}>
                <Ionicons name="person" size={12} color={Colors.primary} />
              </View>
              <Text style={styles.userText}>
                {swap.status === "pending" ? `Requested from ${swap.otherUserName}` : `Swap with ${swap.otherUserName}`}
              </Text>
            </View>
            {daysAgo > 0 && (
              <Text style={styles.timeAgo}>{daysAgo === 1 ? "1 day ago" : `${daysAgo} days ago`}</Text>
            )}
          </View>
          <View style={[styles.itemThumbnail, { backgroundColor: cardColor }]}>
            <Ionicons
              name={swap.itemTitle.toLowerCase().includes("book") || swap.itemTitle.toLowerCase().includes("textbook") || swap.itemTitle.toLowerCase().includes("calculus") ? "book-outline" : "shirt-outline"}
              size={28}
              color={`${Colors.primary}80`}
            />
          </View>
        </View>

        <View style={styles.activeCardActions}>
          {swap.status === "confirmed" ? (
            <>
              <TouchableOpacity
                style={styles.messageBtnPrimary}
                activeOpacity={0.85}
                onPress={() => handleConfirmPickup(swap)}
              >
                <Ionicons name="checkmark-circle-outline" size={16} color={Colors.white} />
                <Text style={styles.messageBtnText}>Confirm Pickup</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.iconBtn}
                activeOpacity={0.8}
                onPress={() => handleMessage(swap)}
              >
                <Ionicons name="chatbubble-outline" size={18} color={Colors.primary} />
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.messageBtnPrimary}
                activeOpacity={0.85}
                onPress={() => handleMessage(swap)}
              >
                <Ionicons name="chatbubble-outline" size={16} color={Colors.white} />
                <Text style={styles.messageBtnText}>Message {swap.otherUserName.split(" ")[0]}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.iconBtn}
                activeOpacity={0.8}
                onPress={() => handleCancelSwap(swap)}
              >
                <Ionicons name="close" size={18} color={Colors.error} />
              </TouchableOpacity>
            </>
          )}
        </View>

        {swap.message && (
          <TouchableOpacity
            style={styles.messagePreview}
            onPress={() => handleMessage(swap)}
            activeOpacity={0.7}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={12} color={Colors.textMuted} />
            <Text style={styles.messagePreviewText} numberOfLines={1}>{swap.message}</Text>
            <Ionicons name="chevron-forward" size={14} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderHistoryCard = (swap: typeof swapRequests[0], index: number) => {
    const daysAgo = Math.floor((Date.now() - new Date(swap.createdAt).getTime()) / 86400000);
    const cardColor = ITEM_COLORS[index % ITEM_COLORS.length];
    const isCancelled = swap.status === "cancelled";

    return (
      <TouchableOpacity
        key={swap.id}
        style={styles.historyCard}
        activeOpacity={0.8}
        onPress={() => handleMessage(swap)}
      >
        <View style={[styles.historyThumbnail, { backgroundColor: cardColor }]}>
          <Ionicons
            name={swap.itemTitle.toLowerCase().includes("book") || swap.itemTitle.toLowerCase().includes("textbook") || swap.itemTitle.toLowerCase().includes("calculus") ? "book-outline" : "shirt-outline"}
            size={22}
            color={`${Colors.primary}80`}
          />
        </View>
        <View style={styles.historyInfo}>
          <Text style={styles.historyTitle} numberOfLines={1}>{swap.itemTitle}</Text>
          <Text style={styles.historyMeta}>
            {isCancelled ? "Cancelled" : `Exchanged with ${swap.otherUserName}`} {"\u2022"} {daysAgo === 0 ? "Today" : daysAgo === 1 ? "1 day ago" : `${daysAgo} days ago`}
          </Text>
        </View>
        <Ionicons
          name={isCancelled ? "close-circle" : "checkmark-circle"}
          size={22}
          color={isCancelled ? Colors.error : Colors.success}
        />
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Exchange Activity</Text>
      </View>

      <View style={styles.tabBar}>
        {(["active", "history"] as Tab[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveTab(tab);
            }}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === "active" ? "Active" : "History"}
            </Text>
            {tab === "active" && activeSwaps.length > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{activeSwaps.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.scrollContent}
      >
        {activeTab === "active" ? (
          <>
            <Text style={styles.sectionLabel}>Active Exchanges</Text>
            {activeSwaps.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="swap-horizontal-outline" size={48} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>No active exchanges</Text>
                <Text style={styles.emptySubtitle}>Browse listings to start your first swap</Text>
                <TouchableOpacity
                  style={styles.browseBtn}
                  onPress={() => router.push("/(tabs)/discover")}
                  activeOpacity={0.85}
                >
                  <Text style={styles.browseBtnText}>Browse Listings</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.cardsList}>
                {activeSwaps.map((swap, i) => renderActiveCard(swap, i))}
              </View>
            )}
          </>
        ) : (
          <>
            <Text style={styles.sectionLabel}>Completed History</Text>
            {historySwaps.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="time-outline" size={48} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>No history yet</Text>
                <Text style={styles.emptySubtitle}>Completed swaps will appear here</Text>
              </View>
            ) : (
              <View style={styles.historyList}>
                {historySwaps.map((swap, i) => renderHistoryCard(swap, i))}
              </View>
            )}
          </>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  headerTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 24,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  tabBar: {
    flexDirection: "row",
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 28,
    marginTop: 8,
  },
  tab: {
    paddingBottom: 12,
    paddingTop: 4,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  tabActive: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: Colors.textMuted,
  },
  tabTextActive: {
    color: Colors.primary,
  },
  tabBadge: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 1,
    minWidth: 18,
    alignItems: "center",
  },
  tabBadgeText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 10,
    color: Colors.white,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  sectionLabel: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 11,
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginTop: 20,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  cardsList: {
    gap: 12,
  },
  activeCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
    gap: 12,
  },
  activeCardTop: {
    flexDirection: "row",
    gap: 12,
  },
  activeCardLeft: {
    flex: 1,
    gap: 4,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusLabel: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  activeCardTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 16,
    color: Colors.text,
    lineHeight: 22,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  userAvatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  userText: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
  },
  timeAgo: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  itemThumbnail: {
    width: 72,
    height: 72,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activeCardActions: {
    flexDirection: "row",
    gap: 8,
  },
  messageBtnPrimary: {
    flex: 1,
    height: 44,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 2,
  },
  messageBtnText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 13,
    color: Colors.white,
  },
  iconBtn: {
    width: 44,
    height: 44,
    backgroundColor: `${Colors.primary}12`,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  messagePreview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  messagePreviewText: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    flex: 1,
    fontStyle: "italic",
  },
  historyList: {
    gap: 8,
  },
  historyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  historyThumbnail: {
    width: 48,
    height: 48,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  historyInfo: {
    flex: 1,
  },
  historyTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: Colors.text,
    marginBottom: 2,
  },
  historyMeta: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 11,
    color: Colors.textSecondary,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 10,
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
  browseBtn: {
    marginTop: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: Colors.primary,
  },
  browseBtnText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: Colors.white,
  },
});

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
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";

export default function ItemDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id, source } = useLocalSearchParams<{ id: string; source?: string }>();
  const { discoverItems, myListings, addSwapRequest, userName } = useApp();
  const [requestSent, setRequestSent] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const discoverItem = discoverItems.find((i) => i.id === id);
  const listingItem = myListings.find((i) => i.id === id);

  const item = discoverItem
    ? {
        id: discoverItem.id,
        title: discoverItem.title,
        subtitle: discoverItem.subtitle,
        category: discoverItem.category,
        condition: discoverItem.condition,
        description: discoverItem.description,
        location: discoverItem.location,
        views: discoverItem.views,
        requests: discoverItem.requests,
        color: discoverItem.color,
        isOwn: false,
      }
    : listingItem
    ? {
        id: listingItem.id,
        title: listingItem.title,
        subtitle: listingItem.category === "uniforms"
          ? `Size: ${listingItem.size || "N/A"} \u2022 ${listingItem.condition}`
          : `${listingItem.author || "N/A"} \u2022 ${listingItem.condition}`,
        category: listingItem.category,
        condition: listingItem.condition,
        description: listingItem.description,
        location: listingItem.location,
        views: listingItem.views,
        requests: listingItem.requests,
        color: listingItem.category === "books" ? "#E8D5C4" : "#D4E6E5",
        isOwn: true,
      }
    : null;

  if (!item) {
    return (
      <View style={[styles.container, { paddingTop: topPad }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.emptyState}>
          <Ionicons name="alert-circle-outline" size={48} color={Colors.textMuted} />
          <Text style={styles.emptyText}>Item not found</Text>
        </View>
      </View>
    );
  }

  const isBook = item.category === "books";

  const handleRequestSwap = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addSwapRequest({
      itemId: item.id,
      itemTitle: item.title,
      otherUserId: "owner_" + item.id,
      otherUserName: "Item Owner",
      status: "pending",
      message: `Hi! I'd like to swap for your ${item.title}.`,
    });
    setRequestSent(true);
    Alert.alert("Swap Requested", `Your swap request for "${item.title}" has been sent!`, [
      { text: "OK" },
    ]);
  };

  const handleMessage = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const swapId = "new_" + item.id;
    router.push({ pathname: "/chat", params: { swapId, otherName: "Item Owner" } });
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Item Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomPad + 100 }}>
        <View style={[styles.imageArea, { backgroundColor: item.color }]}>
          {isBook ? (
            <Ionicons name="book" size={80} color={`${Colors.primary}60`} />
          ) : (
            <MaterialCommunityIcons name="tshirt-crew" size={80} color={`${Colors.primary}60`} />
          )}
          <View style={styles.statsRow}>
            <View style={styles.statBadge}>
              <Ionicons name="eye-outline" size={14} color={Colors.white} />
              <Text style={styles.statBadgeText}>{item.views} views</Text>
            </View>
            <View style={styles.statBadge}>
              <Ionicons name="swap-horizontal" size={14} color={Colors.white} />
              <Text style={styles.statBadgeText}>{item.requests} requests</Text>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.categoryTag}>
            <Text style={styles.categoryTagText}>{item.category.toUpperCase()}</Text>
          </View>

          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>

          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={16} color={Colors.primary} />
            <Text style={styles.locationText}>{item.location}</Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Condition</Text>
          <View style={styles.conditionBadge}>
            <Ionicons name="shield-checkmark-outline" size={16} color={Colors.success} />
            <Text style={styles.conditionText}>{item.condition}</Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>
      </ScrollView>

      {!item.isOwn && (
        <View style={[styles.bottomBar, { paddingBottom: bottomPad + 16 }]}>
          <TouchableOpacity
            style={styles.messageBtn}
            activeOpacity={0.85}
            onPress={handleMessage}
          >
            <Ionicons name="chatbubble-outline" size={20} color={Colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.swapBtn, requestSent && styles.swapBtnDisabled]}
            activeOpacity={0.85}
            onPress={requestSent ? undefined : handleRequestSwap}
            disabled={requestSent}
          >
            <Ionicons name="swap-horizontal" size={20} color={Colors.white} />
            <Text style={styles.swapBtnText}>
              {requestSent ? "Request Sent" : "Request Swap"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 17,
    color: Colors.text,
  },
  imageArea: {
    height: 260,
    marginHorizontal: 16,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  statsRow: {
    position: "absolute",
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    gap: 8,
  },
  statBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: `${Colors.primary}CC`,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statBadgeText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 11,
    color: Colors.white,
  },
  content: {
    padding: 20,
  },
  categoryTag: {
    alignSelf: "flex-start",
    backgroundColor: `${Colors.primary}15`,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 12,
  },
  categoryTagText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 10,
    color: Colors.primary,
    letterSpacing: 1,
  },
  title: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 24,
    color: Colors.text,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  locationText: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 14,
    color: Colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 16,
  },
  sectionTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: Colors.text,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  conditionBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  conditionText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 14,
    color: "#059669",
  },
  description: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: 16,
    paddingTop: 12,
    flexDirection: "row",
    gap: 12,
  },
  messageBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: `${Colors.primary}12`,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  swapBtn: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  swapBtnDisabled: {
    backgroundColor: Colors.textMuted,
    shadowOpacity: 0,
  },
  swapBtnText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 16,
    color: Colors.white,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 16,
    color: Colors.textMuted,
  },
});

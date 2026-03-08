import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Animated,
  Platform,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import * as Haptics from "expo-haptics";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type Category = "all" | "books" | "uniforms" | "new" | "local";

const CATEGORIES: { id: Category; label: string }[] = [
  { id: "all", label: "All" },
  { id: "books", label: "Books" },
  { id: "uniforms", label: "Uniforms" },
  { id: "new", label: "New" },
  { id: "local", label: "Local" },
];

const FEATURED_CARDS = [
  { id: "d2", title: "Rare Edition:\nThe Great Gatsby", subtitle: "1950s Golden Shimmer Edition", badge: "Rare Find" },
  { id: "d1", title: "School Uniform Size M", subtitle: "Navy blazer, excellent condition", badge: "Featured" },
  { id: "d4", title: "GCSE Study Pack", subtitle: "Complete set, all subjects", badge: "Popular" },
];

function FeaturedStack() {
  const [activeCard, setActiveCard] = useState(0);
  const shimmerAnim = useRef(new Animated.Value(-1)).current;

  React.useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.delay(1000),
        Animated.timing(shimmerAnim, { toValue: -1, duration: 0, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: [-SCREEN_WIDTH, SCREEN_WIDTH],
  });

  const card = FEATURED_CARDS[activeCard];

  return (
    <View style={featuredStyles.container}>
      <View style={[featuredStyles.card3]} />
      <View style={[featuredStyles.card2]} />
      <TouchableOpacity
        style={featuredStyles.card1}
        activeOpacity={0.9}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push({ pathname: "/item-detail", params: { id: card.id, source: "discover" } });
        }}
        onLongPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          setActiveCard((prev) => (prev + 1) % FEATURED_CARDS.length);
        }}
      >
        <View style={featuredStyles.bgFill} />
        <Animated.View
          style={[
            featuredStyles.shimmer,
            { transform: [{ translateX: shimmerTranslate }] },
          ]}
        />
        <View style={featuredStyles.cardContent}>
          <View style={featuredStyles.badge}>
            <Text style={featuredStyles.badgeText}>{card.badge}</Text>
          </View>
          <Animated.Text style={featuredStyles.cardTitle}>{card.title}</Animated.Text>
          <Text style={featuredStyles.cardSubtitle}>{card.subtitle}</Text>
        </View>
        <View style={featuredStyles.pageIndicators}>
          {FEATURED_CARDS.map((_, i) => (
            <View
              key={i}
              style={[
                featuredStyles.pageIndicator,
                i === activeCard && featuredStyles.pageIndicatorActive,
              ]}
            />
          ))}
        </View>
      </TouchableOpacity>
    </View>
  );
}

const featuredStyles = StyleSheet.create({
  container: {
    height: 240,
    marginHorizontal: 16,
    position: "relative",
    marginBottom: 8,
  },
  card3: {
    position: "absolute",
    top: -16,
    left: "7.5%",
    right: "7.5%",
    bottom: 0,
    borderRadius: 20,
    backgroundColor: `${Colors.surface}60`,
    borderWidth: 1,
    borderColor: `${Colors.primary}05`,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
  },
  card2: {
    position: "absolute",
    top: -8,
    left: "4%",
    right: "4%",
    bottom: 0,
    borderRadius: 20,
    backgroundColor: `${Colors.surface}80`,
    borderWidth: 1,
    borderColor: `${Colors.primary}08`,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  card1: {
    position: "absolute",
    inset: 0,
    top: 0,
    borderRadius: 20,
    backgroundColor: `${Colors.primary}E0`,
    overflow: "hidden",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  bgFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: `${Colors.primary}DD`,
  },
  shimmer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: "50%",
    opacity: 0.2,
    backgroundColor: "rgba(255, 220, 120, 0.6)",
    transform: [{ skewX: "-20deg" }],
  },
  cardContent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255, 200, 60, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(255, 200, 60, 0.4)",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 8,
  },
  badgeText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 10,
    color: "rgba(255, 230, 130, 1)",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  cardTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 22,
    color: Colors.white,
    lineHeight: 28,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
  },
  pageIndicators: {
    position: "absolute",
    top: 16,
    right: 16,
    flexDirection: "row",
    gap: 4,
  },
  pageIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  pageIndicatorActive: {
    backgroundColor: Colors.white,
    width: 18,
  },
});

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { discoverItems } = useApp();
  const [activeCategory, setActiveCategory] = useState<Category>("all");
  const [searchText, setSearchText] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filteredItems = discoverItems.filter((item) => {
    if (searchText && !item.title.toLowerCase().includes(searchText.toLowerCase())) return false;
    if (activeCategory === "all") return true;
    if (activeCategory === "books") return item.category === "books";
    if (activeCategory === "uniforms") return item.category === "uniforms";
    if (activeCategory === "new") return item.condition === "New" || item.condition === "Like New";
    if (activeCategory === "local") return item.location.toLowerCase().includes("london") || item.location.toLowerCase().includes("local");
    return true;
  });

  const handleItemPress = (itemId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/item-detail", params: { id: itemId, source: "discover" } });
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color={Colors.primary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search swaps..."
            placeholderTextColor={`${Colors.primary}80`}
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText("")}>
              <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={styles.filterBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/post-request");
          }}
        >
          <Ionicons name="options-outline" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
          style={styles.categories}
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.categoryChip, activeCategory === cat.id && styles.categoryChipActive]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setActiveCategory(cat.id);
              }}
              activeOpacity={0.8}
            >
              <Text style={[styles.categoryText, activeCategory === cat.id && styles.categoryTextActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.section}>
          <FeaturedStack />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recommended for You</Text>
            <TouchableOpacity onPress={() => { setActiveCategory("all"); setSearchText(""); }}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.grid}>
            {filteredItems.map((item) => {
              if (item.wide) {
                return (
                  <View key={item.id} style={styles.wideCardWrapper}>
                    <TouchableOpacity
                      style={[styles.wideCard, { backgroundColor: item.color }]}
                      activeOpacity={0.85}
                      onPress={() => handleItemPress(item.id)}
                    >
                      <View style={styles.wideCardContent}>
                        <View style={styles.wideCardLeft}>
                          <Text style={styles.wideCardTitle} numberOfLines={1}>{item.title}</Text>
                          <Text style={styles.wideCardSubtitle}>{item.subtitle}</Text>
                          <View style={styles.locationRow}>
                            <Ionicons name="location-outline" size={11} color={Colors.textSecondary} />
                            <Text style={styles.locationText}>{item.location}</Text>
                          </View>
                        </View>
                        {item.tag && (
                          <View style={styles.nearbyTag}>
                            <Text style={styles.nearbyTagText}>{item.tag}</Text>
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  </View>
                );
              }

              return (
                <View key={item.id} style={styles.gridCardWrapper}>
                  <TouchableOpacity
                    style={[styles.gridCard, { backgroundColor: item.color }]}
                    activeOpacity={0.85}
                    onPress={() => handleItemPress(item.id)}
                  >
                    <View style={styles.gridCardInner}>
                      <View style={styles.gridCardIcon}>
                        {item.category === "books" ? (
                          <Ionicons name="book-outline" size={28} color={`${Colors.primary}80`} />
                        ) : (
                          <MaterialCommunityIcons name="tshirt-crew-outline" size={28} color={`${Colors.primary}80`} />
                        )}
                      </View>
                      <Text style={styles.gridCardTitle} numberOfLines={2}>{item.title}</Text>
                      {item.subtitle ? <Text style={styles.gridCardSubtitle}>{item.subtitle}</Text> : null}
                      <Text style={styles.gridCardLocation} numberOfLines={1}>{item.location}</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>

          {filteredItems.length === 0 && (
            <View style={styles.noResults}>
              <Ionicons name="search-outline" size={40} color={Colors.textMuted} />
              <Text style={styles.noResultsText}>No items found</Text>
              <Text style={styles.noResultsHint}>Try a different search or category</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.requestBanner}
          activeOpacity={0.85}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/post-request");
          }}
        >
          <View style={styles.requestBannerLeft}>
            <Text style={styles.requestBannerTitle}>Need something specific?</Text>
            <Text style={styles.requestBannerSubtitle}>Post a request to the community</Text>
          </View>
          <View style={styles.addBtn}>
            <Ionicons name="add" size={20} color={Colors.white} />
          </View>
        </TouchableOpacity>

        <View style={{ height: 120 }} />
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
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.background,
  },
  searchContainer: {
    flex: 1,
    height: 44,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 8,
  },
  searchIcon: {},
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.text,
  },
  filterBtn: {
    width: 44,
    height: 44,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  categories: {
    marginTop: 8,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    gap: 8,
    paddingVertical: 4,
  },
  categoryChip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
  },
  categoryText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 13,
    color: Colors.primary,
  },
  categoryTextActive: {
    color: Colors.white,
  },
  section: {
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 17,
    color: Colors.primary,
  },
  seeAll: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 13,
    color: Colors.primary,
    opacity: 0.7,
  },
  grid: {
    paddingHorizontal: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  wideCardWrapper: {
    width: "100%",
  },
  gridCardWrapper: {
    width: (SCREEN_WIDTH - 44) / 2,
  },
  wideCard: {
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  wideCardContent: {
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  wideCardLeft: { flex: 1 },
  wideCardTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 16,
    color: Colors.text,
    marginBottom: 2,
  },
  wideCardSubtitle: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 12,
    color: Colors.primary,
    marginBottom: 6,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  locationText: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 11,
    color: Colors.textSecondary,
  },
  nearbyTag: {
    backgroundColor: `${Colors.primary}18`,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  nearbyTagText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 10,
    color: Colors.primary,
    textTransform: "uppercase",
  },
  gridCard: {
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
    aspectRatio: 0.85,
  },
  gridCardInner: {
    flex: 1,
    padding: 12,
    justifyContent: "flex-end",
  },
  gridCardIcon: {
    position: "absolute",
    top: 12,
    right: 12,
    opacity: 0.7,
  },
  gridCardTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 13,
    color: Colors.text,
    lineHeight: 18,
    marginBottom: 2,
  },
  gridCardSubtitle: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 10,
    color: Colors.primary,
    textTransform: "uppercase",
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  gridCardLocation: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 10,
    color: Colors.textSecondary,
  },
  requestBanner: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: `${Colors.primary}08`,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  requestBannerLeft: { flex: 1 },
  requestBannerTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 15,
    color: Colors.primary,
    marginBottom: 2,
  },
  requestBannerSubtitle: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  noResults: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 8,
  },
  noResultsText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 16,
    color: Colors.text,
  },
  noResultsHint: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
  },
});

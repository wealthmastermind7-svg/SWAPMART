import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Dimensions,
  Platform,
  Animated,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import type { ItemCategory } from "@/contexts/AppContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const TOTAL_STEPS = 10;

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { setHasCompletedOnboarding, setUserName, setWishlistType, setShareType } = useApp();

  const [step, setStep] = useState(0);
  const [selectedWishlist, setSelectedWishlist] = useState<ItemCategory>("both");
  const [selectedShare, setSelectedShare] = useState<ItemCategory>("both");
  const [name, setName] = useState("");
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const fadeAnim = useRef(new Animated.Value(1)).current;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const goNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start(() => {
      setStep((prev) => prev + 1);
    });
  };

  const handleComplete = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await setWishlistType(selectedWishlist);
    await setShareType(selectedShare);
    await setUserName(name.trim() || "Friend");
    await setHasCompletedOnboarding(true);
    router.replace("/(tabs)/discover");
  };

  const renderProgress = (filled: number) => (
    <View style={styles.progressRow}>
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            i < filled ? styles.dotFilled : styles.dotEmpty,
          ]}
        />
      ))}
    </View>
  );

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <View style={[styles.screen, { paddingTop: topPad }]}>
            <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
              <View style={styles.heroBox}>
                <View style={styles.heroIllustration1}>
                  <View style={styles.bookCard}>
                    <Ionicons name="book" size={32} color={Colors.white} />
                  </View>
                  <View style={styles.shirtCard}>
                    <MaterialCommunityIcons name="tshirt-crew" size={32} color={Colors.primary} />
                  </View>
                </View>
              </View>

              <View style={styles.textSection}>
                <Text style={styles.headline}>Smart Swaps Await</Text>
                <Text style={styles.subtitle}>Connect, exchange, and declutter with ease.</Text>
              </View>

              <View style={[styles.bottomArea, { paddingBottom: bottomPad + 32 }]}>
                {renderProgress(1)}
                <TouchableOpacity style={styles.primaryBtn} onPress={goNext} activeOpacity={0.85}>
                  <Text style={styles.primaryBtnText}>Get Started</Text>
                  <Ionicons name="arrow-forward" size={20} color={Colors.white} />
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        );

      case 1:
        return (
          <View style={[styles.screen, { paddingTop: topPad }]}>
            <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
              <View style={[styles.heroBox, { backgroundColor: Colors.surface }]}>
                <View style={styles.savingGrid}>
                  <View style={styles.savingCard}>
                    <Ionicons name="cash-outline" size={36} color={Colors.primary} />
                    <Text style={styles.savingLabel}>MONEY SAVED</Text>
                  </View>
                  <View style={styles.savingCard}>
                    <MaterialCommunityIcons name="recycle" size={36} color={Colors.primary} />
                    <Text style={styles.savingLabel}>ITEMS REUSED</Text>
                  </View>
                </View>
              </View>

              <View style={styles.textSection}>
                <Text style={styles.headline}>Save More, Waste Less</Text>
                <Text style={styles.subtitle}>Unlock value from your unused items and find what you need.</Text>
              </View>

              <View style={[styles.bottomArea, { paddingBottom: bottomPad + 32 }]}>
                {renderProgress(1)}
                <TouchableOpacity style={styles.primaryBtn} onPress={goNext} activeOpacity={0.85}>
                  <Text style={styles.primaryBtnText}>Next</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        );

      case 2:
        return (
          <View style={[styles.screen, { paddingTop: topPad }]}>
            <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
              <View style={[styles.heroBoxSmall, { backgroundColor: `${Colors.primary}08` }]}>
                <View style={styles.notebookIllustration}>
                  <View style={[styles.notebookBack, { transform: [{ rotate: "3deg" }] }]} />
                  <View style={[styles.notebookFront, { transform: [{ rotate: "-3deg" }] }]}>
                    <View style={styles.notebookLine} />
                    <View style={[styles.notebookLine, { width: "75%" }]} />
                    <View style={styles.notebookLine} />
                    <View style={styles.notebookCheck}>
                      <Ionicons name="checkmark" size={12} color={Colors.primary} />
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.textSection}>
                <Text style={styles.headline}>What's on Your Wishlist?</Text>
              </View>

              <View style={styles.selectionArea}>
                <TouchableOpacity
                  style={[styles.selectionBtn, selectedWishlist === "books" && styles.selectionBtnActive]}
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedWishlist("books"); }}
                  activeOpacity={0.8}
                >
                  <View style={styles.selectionLeft}>
                    <Ionicons name="book-outline" size={22} color={Colors.primary} />
                    <Text style={styles.selectionText}>Books</Text>
                  </View>
                  {selectedWishlist === "books" && <Ionicons name="checkmark-circle" size={22} color={Colors.primary} />}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.selectionBtn, selectedWishlist === "uniforms" && styles.selectionBtnActive]}
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedWishlist("uniforms"); }}
                  activeOpacity={0.8}
                >
                  <View style={styles.selectionLeft}>
                    <MaterialCommunityIcons name="tshirt-crew-outline" size={22} color={Colors.primary} />
                    <Text style={styles.selectionText}>Uniforms</Text>
                  </View>
                  {selectedWishlist === "uniforms" && <Ionicons name="checkmark-circle" size={22} color={Colors.primary} />}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.skipLink}
                  onPress={() => { setSelectedWishlist("both"); goNext(); }}
                >
                  <Text style={styles.skipText}>I'm open to anything</Text>
                </TouchableOpacity>
              </View>

              <View style={[styles.bottomArea, { paddingBottom: bottomPad + 32 }]}>
                {renderProgress(2)}
                <TouchableOpacity style={styles.primaryBtn} onPress={goNext} activeOpacity={0.85}>
                  <Text style={styles.primaryBtnText}>Continue</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        );

      case 3:
        return (
          <View style={[styles.screen, { paddingTop: topPad }]}>
            <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
              <TouchableOpacity style={styles.backBtn} onPress={() => setStep((p) => p - 1)}>
                <Ionicons name="arrow-back" size={20} color={Colors.primary} />
              </TouchableOpacity>

              <View style={styles.textSection}>
                <Text style={styles.headline}>What Do You Have to Share?</Text>
              </View>

              <View style={[styles.heroCircle]}>
                <Ionicons name="share-social-outline" size={64} color={Colors.primary} />
              </View>

              <View style={styles.selectionArea}>
                <TouchableOpacity
                  style={[styles.selectionBtn, selectedShare === "books" && styles.selectionBtnActive]}
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedShare("books"); }}
                  activeOpacity={0.8}
                >
                  <View style={styles.selectionLeft}>
                    <Ionicons name="book-outline" size={22} color={Colors.primary} />
                    <Text style={styles.selectionText}>My Books</Text>
                  </View>
                  {selectedShare === "books" && <Ionicons name="checkmark-circle" size={22} color={Colors.primary} />}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.selectionBtn, selectedShare === "uniforms" && styles.selectionBtnActive]}
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedShare("uniforms"); }}
                  activeOpacity={0.8}
                >
                  <View style={styles.selectionLeft}>
                    <MaterialCommunityIcons name="tshirt-crew-outline" size={22} color={Colors.primary} />
                    <Text style={styles.selectionText}>My Uniforms</Text>
                  </View>
                  {selectedShare === "uniforms" && <Ionicons name="checkmark-circle" size={22} color={Colors.primary} />}
                </TouchableOpacity>

                <TouchableOpacity style={styles.skipLink} onPress={() => { setSelectedShare("both"); goNext(); }}>
                  <Text style={styles.skipText}>Just browsing for now</Text>
                </TouchableOpacity>
              </View>

              <View style={[styles.bottomArea, { paddingBottom: bottomPad + 32 }]}>
                {renderProgress(3)}
                <TouchableOpacity style={styles.primaryBtn} onPress={goNext} activeOpacity={0.85}>
                  <Text style={styles.primaryBtnText}>Continue</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        );

      case 4:
        return (
          <View style={[styles.screen, { paddingTop: topPad }]}>
            <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
              <View style={[styles.heroBox, styles.heroMapBg]}>
                <View style={styles.mapOverlay}>
                  <View style={styles.mapIconBg}>
                    <Ionicons name="location" size={48} color={Colors.primary} />
                  </View>
                  <View style={[styles.mapPin, { top: -30, left: -40 }]}>
                    <Ionicons name="book" size={16} color={Colors.primary} />
                  </View>
                  <View style={[styles.mapPin, { top: 40, right: -50 }]}>
                    <MaterialCommunityIcons name="tshirt-crew" size={16} color={Colors.primary} />
                  </View>
                  <View style={[styles.mapPin, { bottom: -20, right: 10 }]}>
                    <Ionicons name="book-outline" size={16} color={Colors.primary} />
                  </View>
                </View>
              </View>

              <View style={styles.textSection}>
                <Text style={styles.headline}>Swaps Near You</Text>
                <Text style={styles.subtitle}>Connect with your local community for convenient exchanges.</Text>
              </View>

              <View style={[styles.bottomArea, { paddingBottom: bottomPad + 32 }]}>
                {renderProgress(4)}
                <TouchableOpacity style={styles.primaryBtn} onPress={async () => {
                  try {
                    const { status } = await Location.requestForegroundPermissionsAsync();
                    if (status === "granted") {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    }
                  } catch (_) {}
                  goNext();
                }} activeOpacity={0.85}>
                  <Text style={styles.primaryBtnText}>Enable Location Access</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.skipLink} onPress={goNext}>
                  <Text style={[styles.skipText, { marginTop: 8 }]}>Maybe later</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        );

      case 5:
        return (
          <View style={[styles.screenDark, { paddingTop: topPad }]}>
            <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
              <View style={styles.blurredAppPreview}>
                <View style={styles.mockSearchBar}>
                  <Ionicons name="search" size={16} color={Colors.primary} />
                  <View style={styles.mockSearchLine} />
                </View>
                {[1, 2, 3].map((i) => (
                  <View key={i} style={styles.mockCard}>
                    <View style={styles.mockCardImage} />
                    <View style={styles.mockCardLines}>
                      <View style={[styles.mockLine, { width: "75%" }]} />
                      <View style={[styles.mockLine, { width: "50%", marginTop: 4 }]} />
                    </View>
                  </View>
                ))}
              </View>

              <View style={[styles.overlayGradient, { paddingBottom: bottomPad + 32 }]}>
                <View style={styles.textSection}>
                  <Text style={styles.headline}>Effortless Discovery</Text>
                  <Text style={styles.subtitle}>Find exactly what you're looking for, or browse new listings.</Text>
                </View>
                {renderProgress(5)}
                <TouchableOpacity style={[styles.primaryBtn, { marginTop: 16 }]} onPress={goNext} activeOpacity={0.85}>
                  <Text style={styles.primaryBtnText}>Explore Features</Text>
                  <Ionicons name="arrow-forward" size={20} color={Colors.white} />
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        );

      case 6:
        return (
          <View style={[styles.screen, { paddingTop: topPad }]}>
            <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
              <View style={styles.textSection}>
                <Text style={styles.headline}>List an Item in Seconds</Text>
                <Text style={styles.subtitle}>Sharing your items is quick, easy, and impactful.</Text>
              </View>

              <View style={styles.stepsArea}>
                {[
                  { icon: "camera", label: "Take a Photo", step: "Step 1" },
                  { icon: "create-outline", label: "Add Description...", step: "Step 2" },
                  { icon: "pricetag-outline", label: "Select Category", step: "Step 3" },
                ].map((item, i) => (
                  <View key={i} style={styles.stepCard}>
                    <View style={styles.stepIconBox}>
                      <Ionicons name={item.icon as any} size={22} color={Colors.white} />
                    </View>
                    <View style={styles.stepText}>
                      <Text style={styles.stepLabel}>{item.step}</Text>
                      <Text style={[styles.stepTitle, i === 1 && styles.stepTitleItalic]}>{item.label}</Text>
                    </View>
                    {i !== 1 && <Ionicons name="chevron-forward" size={18} color={`${Colors.primary}60`} />}
                  </View>
                ))}
              </View>

              <View style={[styles.bottomArea, { paddingBottom: bottomPad + 32 }]}>
                {renderProgress(6)}
                <TouchableOpacity style={styles.primaryBtn} onPress={goNext} activeOpacity={0.85}>
                  <Text style={styles.primaryBtnText}>See How It Works</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        );

      case 7:
        return (
          <View style={[styles.screen, { paddingTop: topPad }]}>
            <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
              <View style={styles.communityHero}>
                <View style={styles.avatarCloud}>
                  {["#4A7C7A", "#EFECE5", "#4A7C7A", "#EFECE5", "#4A7C7A"].map((bg, i) => (
                    <View
                      key={i}
                      style={[styles.avatar, { backgroundColor: bg, zIndex: i === 2 ? 5 : 2, marginLeft: i === 0 ? 0 : -10 }]}
                    >
                      <Ionicons name="person" size={20} color={bg === "#4A7C7A" ? Colors.white : Colors.primary} />
                    </View>
                  ))}
                </View>
                <Text style={styles.communityNumber}>50,000+</Text>
                <Text style={styles.communitySubtitle}>users in your local area</Text>
              </View>

              <View style={styles.textSection}>
                <Text style={styles.headline}>Join Our Thriving Community</Text>
                <Text style={styles.subtitle}>Connect with like-minded individuals and make a difference.</Text>
              </View>

              <View style={[styles.bottomArea, { paddingBottom: bottomPad + 32 }]}>
                {renderProgress(7)}
                <TouchableOpacity style={styles.primaryBtn} onPress={goNext} activeOpacity={0.85}>
                  <Text style={styles.primaryBtnText}>Next</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        );

      case 8:
        return (
          <View style={[styles.screen, { paddingTop: topPad }]}>
            <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
              <View style={styles.notificationHero}>
                <View style={styles.notifGlow} />
                <View style={styles.notifCard}>
                  <Ionicons name="notifications" size={64} color={Colors.primary} />
                  <View style={styles.notifBadge}>
                    <Ionicons name="book" size={14} color={Colors.white} />
                  </View>
                </View>
                <View style={[styles.notifFloat, { top: 0, left: 0 }]}>
                  <Ionicons name="checkmark-circle" size={22} color={Colors.primary} />
                </View>
                <View style={[styles.notifFloat, { bottom: 0, right: 0 }]}>
                  <Ionicons name="person" size={18} color={Colors.primary} />
                </View>
              </View>

              <View style={styles.textSection}>
                <Text style={styles.headline}>Never Miss a Swap</Text>
                <Text style={styles.subtitle}>Get instant alerts for new listings you're interested in, or when someone wants your items.</Text>
              </View>

              <View style={[styles.bottomArea, { paddingBottom: bottomPad + 32 }]}>
                {renderProgress(8)}
                <TouchableOpacity style={styles.primaryBtn} onPress={async () => {
                  if (Platform.OS !== "web") {
                    try {
                      const { default: Notifications } = await import("expo-notifications");
                      const { status } = await Notifications.requestPermissionsAsync();
                      if (status === "granted") {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                      }
                    } catch (_) {}
                  }
                  setNotificationsEnabled(true);
                  goNext();
                }} activeOpacity={0.85}>
                  <Text style={styles.primaryBtnText}>Enable Notifications</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.skipLink} onPress={goNext}>
                  <Text style={[styles.skipText, { marginTop: 8 }]}>Not now</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        );

      case 9:
        return (
          <View style={[styles.screen, { paddingTop: topPad }]}>
            <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
              <View style={styles.nameHeroArea}>
                <View style={styles.avatarLarge}>
                  <Ionicons name="person" size={44} color={`${Colors.primary}80`} />
                  <View style={styles.cameraBtn}>
                    <Ionicons name="camera" size={12} color={Colors.white} />
                  </View>
                </View>
              </View>

              <View style={styles.textSection}>
                <Text style={styles.headline}>What Should We{"\n"}Call You?</Text>
                <Text style={styles.subtitle}>This helps personalize your experience in our swap community.</Text>
              </View>

              <View style={styles.inputArea}>
                <Text style={styles.inputLabel}>Your Name</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Sarah Jenkins"
                  placeholderTextColor={Colors.textMuted}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </View>

              <View style={[styles.bottomArea, { paddingBottom: bottomPad + 32 }]}>
                {renderProgress(9)}
                <Text style={styles.stepCounter}>Step 9 of 10</Text>
                <TouchableOpacity style={styles.primaryBtn} onPress={goNext} activeOpacity={0.85}>
                  <Text style={styles.primaryBtnText}>Continue</Text>
                  <Ionicons name="arrow-forward" size={20} color={Colors.white} />
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        );

      case 10:
        return (
          <View style={[styles.screen, { paddingTop: topPad }]}>
            <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
              <View style={styles.readyHero}>
                <View style={styles.readyCircle}>
                  <Ionicons name="people" size={64} color={Colors.primary} />
                  <View style={styles.readyIcons}>
                    <Ionicons name="book" size={28} color={Colors.primary} />
                    <MaterialCommunityIcons name="tshirt-crew" size={28} color={Colors.primary} />
                  </View>
                </View>
              </View>

              <View style={styles.textSection}>
                <Text style={styles.headline}>Ready to Start Swapping?</Text>
                <Text style={[styles.subtitle, { color: `${Colors.primary}CC` }]}>Your sustainable, community-powered journey begins now.</Text>
              </View>

              <View style={[styles.bottomArea, { paddingBottom: bottomPad + 32 }]}>
                {renderProgress(10)}
                <TouchableOpacity style={[styles.primaryBtn, styles.primaryBtnLarge]} onPress={handleComplete} activeOpacity={0.85}>
                  <Text style={styles.primaryBtnText}>Start Swapping!</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {renderStep()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: { flex: 1 },
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
    flexDirection: "column",
  },
  screenDark: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  heroBox: {
    marginHorizontal: 24,
    marginTop: 24,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.6)",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    overflow: "hidden",
  },
  heroBoxSmall: {
    marginHorizontal: 24,
    marginTop: 16,
    borderRadius: 20,
    aspectRatio: 1,
    maxHeight: 220,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  heroIllustration1: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
  },
  bookCard: {
    position: "absolute",
    width: 140,
    height: 180,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    transform: [{ rotate: "-6deg" }],
    alignItems: "flex-end",
    justifyContent: "flex-end",
    padding: 16,
    left: 50,
    top: 40,
  },
  shirtCard: {
    position: "absolute",
    width: 160,
    height: 120,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    transform: [{ rotate: "12deg" }],
    alignItems: "center",
    justifyContent: "center",
    right: 30,
    bottom: 60,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  heroMapBg: {
    backgroundColor: Colors.surface,
  },
  mapOverlay: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  mapIconBg: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  mapPin: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },

  heroCircle: {
    alignSelf: "center",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: `${Colors.primary}08`,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 16,
  },

  savingGrid: {
    flexDirection: "row",
    gap: 16,
    padding: 24,
  },
  savingCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  savingLabel: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_700Bold",
    color: Colors.text,
    textAlign: "center",
    letterSpacing: 0.5,
  },

  notebookIllustration: {
    width: 140,
    height: 140,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  notebookBack: {
    position: "absolute",
    inset: 0,
    backgroundColor: Colors.white,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  notebookFront: {
    position: "absolute",
    inset: 0,
    backgroundColor: Colors.white,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
  },
  notebookLine: {
    width: "100%",
    height: 6,
    backgroundColor: `${Colors.primary}15`,
    borderRadius: 3,
    marginBottom: 8,
  },
  notebookCheck: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: `${Colors.primary}20`,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },

  textSection: {
    paddingHorizontal: 32,
    paddingTop: 24,
    alignItems: "center",
  },
  headline: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 32,
    color: Colors.text,
    textAlign: "center",
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    marginTop: 12,
  },

  selectionArea: {
    paddingHorizontal: 24,
    paddingTop: 20,
    gap: 12,
  },
  selectionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    height: 60,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  selectionBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
  },
  selectionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  selectionText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 17,
    color: Colors.text,
  },
  skipLink: {
    alignItems: "center",
    paddingVertical: 4,
  },
  skipText: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 14,
    color: Colors.textMuted,
  },

  stepsArea: {
    paddingHorizontal: 24,
    paddingTop: 12,
    gap: 12,
    flex: 1,
    justifyContent: "center",
  },
  stepCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  stepIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  stepText: { flex: 1 },
  stepLabel: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 10,
    color: Colors.primary,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 2,
  },
  stepTitle: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 17,
    color: Colors.text,
  },
  stepTitleItalic: {
    fontFamily: "PlusJakartaSans_400Regular",
    color: Colors.textMuted,
    fontStyle: "italic",
  },

  communityHero: {
    alignItems: "center",
    paddingTop: 32,
    paddingHorizontal: 24,
  },
  avatarCloud: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: Colors.background,
  },
  communityNumber: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 52,
    color: Colors.primary,
    letterSpacing: -1,
    lineHeight: 60,
  },
  communitySubtitle: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 16,
    color: `${Colors.primary}CC`,
    marginTop: 4,
  },

  notificationHero: {
    alignSelf: "center",
    width: 200,
    height: 200,
    marginTop: 32,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  notifGlow: {
    position: "absolute",
    inset: 0,
    borderRadius: 100,
    backgroundColor: `${Colors.primary}12`,
  },
  notifCard: {
    width: 140,
    height: 140,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  notifBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: Colors.white,
  },
  notifFloat: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: `${Colors.primary}20`,
    alignItems: "center",
    justifyContent: "center",
  },

  nameHeroArea: {
    alignItems: "center",
    marginTop: 40,
  },
  avatarLarge: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: `${Colors.primary}12`,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    borderColor: Colors.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  cameraBtn: {
    position: "absolute",
    bottom: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  inputArea: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  inputLabel: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 13,
    color: `${Colors.primary}CC`,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  textInput: {
    height: 56,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: Colors.white,
    fontSize: 17,
    fontFamily: "PlusJakartaSans_500Medium",
    color: Colors.text,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },

  readyHero: {
    alignItems: "center",
    marginTop: 32,
    paddingHorizontal: 24,
  },
  readyCircle: {
    width: SCREEN_WIDTH * 0.6,
    height: SCREEN_WIDTH * 0.6,
    maxWidth: 260,
    maxHeight: 260,
    borderRadius: 1000,
    backgroundColor: `${Colors.primary}10`,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  readyIcons: {
    flexDirection: "row",
    gap: 16,
  },

  blurredAppPreview: {
    position: "absolute",
    inset: 0,
    opacity: 0.35,
    padding: 24,
    paddingTop: 60,
    gap: 16,
  },
  mockSearchBar: {
    height: 44,
    borderRadius: 22,
    backgroundColor: `${Colors.primary}15`,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 8,
  },
  mockSearchLine: {
    width: 100,
    height: 8,
    borderRadius: 4,
    backgroundColor: `${Colors.primary}20`,
  },
  mockCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  mockCardImage: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: "#E5E5E0",
    borderRadius: 8,
    marginBottom: 8,
  },
  mockCardLines: { flex: 1 },
  mockLine: {
    height: 10,
    backgroundColor: "#E5E5E0",
    borderRadius: 5,
  },
  overlayGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 32,
    paddingTop: 40,
    backgroundColor: "rgba(245,245,240,0.95)",
    gap: 8,
  },

  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Colors.primary}12`,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 24,
    marginTop: 12,
  },

  bottomArea: {
    paddingHorizontal: 24,
    paddingTop: 24,
    alignItems: "center",
    gap: 16,
    marginTop: "auto",
  },
  progressRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  dot: {
    borderRadius: 4,
  },
  dotFilled: {
    width: 8,
    height: 8,
    backgroundColor: Colors.primary,
  },
  dotEmpty: {
    width: 7,
    height: 7,
    backgroundColor: `${Colors.primary}25`,
  },

  primaryBtn: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 3,
  },
  primaryBtnLarge: {
    height: 60,
    borderRadius: 30,
  },
  primaryBtnText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 16,
    color: Colors.white,
    letterSpacing: 0.3,
  },
  stepCounter: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: -8,
  },
});

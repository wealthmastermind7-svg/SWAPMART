import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
  Alert,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";

type Category = "books" | "uniforms";

export default function AddWishlistScreen() {
  const insets = useSafeAreaInsets();
  const { addToWishlist } = useApp();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("books");
  const [grade, setGrade] = useState("");
  const [size, setSize] = useState("");

  const handleSubmit = () => {
    if (!title.trim()) {
      Alert.alert("Title Required", "Please enter what you're looking for.");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Keyboard.dismiss();

    addToWishlist({
      title: title.trim(),
      category,
      grade: category === "books" ? grade.trim() || undefined : undefined,
      size: category === "uniforms" ? size.trim() || undefined : undefined,
    });

    Alert.alert("Added!", `"${title.trim()}" has been added to your wishlist.`, [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
          <Ionicons name="close" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add to Wishlist</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAwareScrollViewCompat
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
        bottomOffset={60}
      >
        <View style={styles.iconArea}>
          <View style={styles.iconCircle}>
            <Ionicons name="heart" size={36} color={Colors.primary} />
          </View>
          <Text style={styles.iconText}>What are you looking for?</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Item Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Chemistry Textbook Grade 9"
              placeholderTextColor={Colors.textMuted}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.categoryRow}>
              <TouchableOpacity
                style={[styles.categoryBtn, category === "books" && styles.categoryBtnActive]}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCategory("books"); }}
              >
                <Ionicons name="book-outline" size={18} color={category === "books" ? Colors.white : Colors.primary} />
                <Text style={[styles.categoryBtnText, category === "books" && styles.categoryBtnTextActive]}>Books</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.categoryBtn, category === "uniforms" && styles.categoryBtnActive]}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCategory("uniforms"); }}
              >
                <MaterialCommunityIcons name="tshirt-crew-outline" size={18} color={category === "uniforms" ? Colors.white : Colors.primary} />
                <Text style={[styles.categoryBtnText, category === "uniforms" && styles.categoryBtnTextActive]}>Uniforms</Text>
              </TouchableOpacity>
            </View>
          </View>

          {category === "books" && (
            <View style={styles.field}>
              <Text style={styles.label}>Grade Level</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Grade 9, GCSE"
                placeholderTextColor={Colors.textMuted}
                value={grade}
                onChangeText={setGrade}
              />
            </View>
          )}

          {category === "uniforms" && (
            <View style={styles.field}>
              <Text style={styles.label}>Size</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Medium, Size 10"
                placeholderTextColor={Colors.textMuted}
                value={size}
                onChangeText={setSize}
              />
            </View>
          )}
        </View>
      </KeyboardAwareScrollViewCompat>

      <View style={[styles.bottomBar, { paddingBottom: bottomPad + 16 }]}>
        <TouchableOpacity
          style={[styles.submitBtn, !title.trim() && styles.submitBtnDisabled]}
          activeOpacity={0.85}
          onPress={handleSubmit}
          disabled={!title.trim()}
        >
          <Ionicons name="heart" size={20} color={Colors.white} />
          <Text style={styles.submitBtnText}>Add to Wishlist</Text>
        </TouchableOpacity>
      </View>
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
  closeBtn: {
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
  scrollView: {
    flex: 1,
  },
  iconArea: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 12,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: `${Colors.primary}12`,
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 16,
    color: Colors.textSecondary,
  },
  form: {
    paddingHorizontal: 16,
    gap: 20,
  },
  field: {
    gap: 8,
  },
  label: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 13,
    color: Colors.text,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    height: 48,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryRow: {
    flexDirection: "row",
    gap: 10,
  },
  categoryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  categoryBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryBtnText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 14,
    color: Colors.primary,
  },
  categoryBtnTextActive: {
    color: Colors.white,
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
  },
  submitBtn: {
    height: 56,
    borderRadius: 28,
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
  submitBtnDisabled: {
    backgroundColor: Colors.textMuted,
    shadowOpacity: 0,
  },
  submitBtnText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 16,
    color: Colors.white,
  },
});

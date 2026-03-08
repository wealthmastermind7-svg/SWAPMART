import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
  Alert,
  Image,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";

type Category = "books" | "uniforms";
type Condition = "New" | "Like New" | "Good" | "Fair";

const CONDITIONS: Condition[] = ["New", "Like New", "Good", "Fair"];

export default function CreateListingScreen() {
  const insets = useSafeAreaInsets();
  const { addListing } = useApp();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("books");
  const [condition, setCondition] = useState<Condition>("Good");
  const [description, setDescription] = useState("");
  const [size, setSize] = useState("");
  const [author, setAuthor] = useState("");
  const [location, setLocation] = useState("");

  const handleTakePhoto = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Camera access is needed to take photos of your items.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handlePickImage = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Photo library access is needed to select photos.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      Alert.alert("Title Required", "Please enter a title for your listing.");
      return;
    }
    if (!location.trim()) {
      Alert.alert("Location Required", "Please enter a location.");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Keyboard.dismiss();

    addListing({
      title: title.trim(),
      category,
      condition,
      description: description.trim(),
      imageUri: imageUri || undefined,
      size: category === "uniforms" ? size.trim() || undefined : undefined,
      author: category === "books" ? author.trim() || undefined : undefined,
      location: location.trim(),
    });

    Alert.alert("Listed!", `"${title.trim()}" has been added to your listings.`, [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
          <Ionicons name="close" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Listing</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAwareScrollViewCompat
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
        bottomOffset={60}
      >
        <TouchableOpacity
          style={[styles.photoArea, imageUri && styles.photoAreaFilled]}
          activeOpacity={0.8}
          onPress={() => {
            Alert.alert("Add Photo", "Choose a source", [
              { text: "Take Photo", onPress: handleTakePhoto },
              { text: "Choose from Library", onPress: handlePickImage },
              { text: "Cancel", style: "cancel" },
            ]);
          }}
        >
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.photoImage} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons name="camera" size={36} color={Colors.primary} />
              <Text style={styles.photoText}>Add Photo</Text>
              <Text style={styles.photoHint}>Tap to take or choose a photo</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Navy School Blazer"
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

          <View style={styles.field}>
            <Text style={styles.label}>Condition</Text>
            <View style={styles.conditionRow}>
              {CONDITIONS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.conditionChip, condition === c && styles.conditionChipActive]}
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCondition(c); }}
                >
                  <Text style={[styles.conditionChipText, condition === c && styles.conditionChipTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {category === "uniforms" && (
            <View style={styles.field}>
              <Text style={styles.label}>Size</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Large, Size 10"
                placeholderTextColor={Colors.textMuted}
                value={size}
                onChangeText={setSize}
              />
            </View>
          )}

          {category === "books" && (
            <View style={styles.field}>
              <Text style={styles.label}>Author / Publisher</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Pearson, Oxford"
                placeholderTextColor={Colors.textMuted}
                value={author}
                onChangeText={setAuthor}
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Location</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. North London, UK"
              placeholderTextColor={Colors.textMuted}
              value={location}
              onChangeText={setLocation}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe your item..."
              placeholderTextColor={Colors.textMuted}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>
      </KeyboardAwareScrollViewCompat>

      <View style={[styles.bottomBar, { paddingBottom: bottomPad + 16 }]}>
        <TouchableOpacity
          style={[styles.submitBtn, !title.trim() && styles.submitBtnDisabled]}
          activeOpacity={0.85}
          onPress={handleSubmit}
          disabled={!title.trim()}
        >
          <Ionicons name="add" size={22} color={Colors.white} />
          <Text style={styles.submitBtnText}>Create Listing</Text>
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
  photoArea: {
    marginHorizontal: 16,
    height: 200,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: "dashed",
    overflow: "hidden",
  },
  photoAreaFilled: {
    borderStyle: "solid",
    borderColor: Colors.primary,
  },
  photoPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  photoText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 16,
    color: Colors.primary,
  },
  photoHint: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  photoImage: {
    width: "100%",
    height: "100%",
  },
  form: {
    paddingHorizontal: 16,
    paddingTop: 20,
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
  textArea: {
    height: 100,
    paddingTop: 14,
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
  conditionRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  conditionChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  conditionChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  conditionChipText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 13,
    color: Colors.primary,
  },
  conditionChipTextActive: {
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

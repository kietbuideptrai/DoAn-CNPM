import { useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type {
  ImageSourcePropType,
  ImageStyle,
  StyleProp,
} from "react-native";
import { useTheme } from "@/theme";

// Ảnh hiện vật do người dùng cung cấp, đóng gói cùng app.
// API trả đường dẫn tương đối nên mobile ánh xạ sang asset local tương ứng.
const localArtifactImages: Record<string, ImageSourcePropType> = {
  "/images/artifacts/a-1-skyraider.jpg": require("../../assets/images/artifacts/a-1-skyraider.jpg"),
  "/images/artifacts/f-5a.jpg": require("../../assets/images/artifacts/f-5a.jpg"),
  "/images/artifacts/phao-155mm.jpg": require("../../assets/images/artifacts/phao-155mm.jpg"),
  "/images/artifacts/chuong-cop-con-dao.jpg": require("../../assets/images/artifacts/chuong-cop-con-dao.jpg"),
  "/images/artifacts/may-chem.jpg": require("../../assets/images/artifacts/may-chem.jpg"),
};

interface ArtifactImageProps {
  accessibilityLabel: string;
  source: string;
  style: StyleProp<ImageStyle>;
}

export function ArtifactImage({
  accessibilityLabel,
  source,
  style,
}: ArtifactImageProps) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [hasLoadError, setHasLoadError] = useState(false);
  const isRightsPlaceholder =
    source === "/images/artifacts/museum-placeholder.svg";
  const localSource = localArtifactImages[source];

  if (hasLoadError || isRightsPlaceholder) {
    return (
      <View
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="image"
        style={[style, styles.placeholder]}
      >
        <Text style={styles.placeholderMark}>◇</Text>
        <Text style={styles.placeholderText}>
          {isRightsPlaceholder
            ? "Ảnh chờ xác nhận quyền sử dụng"
            : "Không tải được ảnh hiện vật"}
        </Text>
      </View>
    );
  }

  return (
    <Image
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="image"
      onError={() => setHasLoadError(true)}
      resizeMode="cover"
      source={localSource ?? { uri: source }}
      style={style}
    />
  );
}

function createStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    placeholder: {
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.highlight,
    },
    placeholderMark: {
      marginBottom: 8,
      color: colors.muted,
      fontSize: 28,
    },
    placeholderText: {
      color: colors.muted,
      fontSize: 13,
      textAlign: "center",
    },
  });
}

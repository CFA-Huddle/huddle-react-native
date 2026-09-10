import { Colors } from "@/constants/theme";
import { LinearGradient } from "expo-linear-gradient";
import { ReactNode } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

const DEFAULT_HEIGHT = 36;

function withAlpha(hex: string, alphaHex: string) {
  return `${hex}${alphaHex}`;
}

interface ScrollFadeProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  color?: string;
  height?: number;
  edges?: ("top" | "bottom")[];
}

export default function ScrollFade({
  children,
  style,
  color = Colors.card,
  height = DEFAULT_HEIGHT,
  edges = ["top", "bottom"],
}: ScrollFadeProps) {
  const opaque = withAlpha(color, "FF");
  const transparent = withAlpha(color, "00");

  return (
    <View style={[styles.container, { backgroundColor: color }, style]}>
      {children}
      {edges.includes("top") && (
        <LinearGradient
          colors={[opaque, transparent]}
          style={[styles.fade, { height, top: 0 }]}
          pointerEvents="none"
        />
      )}
      {edges.includes("bottom") && (
        <LinearGradient
          colors={[transparent, opaque]}
          style={[styles.fade, { height, bottom: 0 }]}
          pointerEvents="none"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  fade: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 1,
  },
});

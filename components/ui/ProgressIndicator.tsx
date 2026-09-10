import CheckmarkIcon from "@/assets/icons/checkmark.svg";
import { Colors, TextStyles } from "@/constants/theme";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G } from "react-native-svg";

const COMPACT_SIZE = 28;
const STATUS_SIZE = 30;
const PROGRESS_STROKE_WIDTH = 3.5;

const CircularProgress = ({
  progress,
  size,
}: {
  progress: number;
  size: number;
}) => {
  const radius = (size - PROGRESS_STROKE_WIDTH) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, progress));
  const strokeDashoffset = circumference * (1 - clamped / 100);
  const center = size / 2;

  return (
    <Svg width={size} height={size}>
      <G rotation={-90} origin={`${center}, ${center}`}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={Colors.border}
          strokeWidth={PROGRESS_STROKE_WIDTH}
          fill="none"
        />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={Colors.primary}
          strokeWidth={PROGRESS_STROKE_WIDTH}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="butt"
        />
      </G>
    </Svg>
  );
};

const ProgressVisual = ({
  progress,
  size,
}: {
  progress: number;
  size: number;
}) => {
  if (progress >= 100) {
    return (
      <View
        style={[
          styles.completeBadge,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      >
        <CheckmarkIcon width={12} height={10} color={Colors.textInverse} />
      </View>
    );
  }

  return <CircularProgress progress={progress} size={size} />;
};

const ProgressIndicator = ({
  progress,
  variant = "compact",
}: {
  progress: number;
  variant?: "compact" | "status";
}) => {
  const rounded = Math.round(progress);
  const isStatus = variant === "status";
  const size = isStatus ? STATUS_SIZE : COMPACT_SIZE;
  const visual = <ProgressVisual progress={progress} size={size} />;
  const label = (
    <Text style={styles.progressLabel}>
      {isStatus ? `${rounded}% Completed` : `${rounded}%`}
    </Text>
  );

  return (
    <View style={[styles.progressRow, isStatus && styles.statusRow]}>
      {isStatus ? visual : label}
      {isStatus ? label : visual}
    </View>
  );
};

const styles = StyleSheet.create({
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusRow: {
    paddingVertical: 6,
    alignSelf: "flex-start",
  },
  progressLabel: {
    fontSize: TextStyles.meta.fontSize,
    fontFamily: TextStyles.meta.fontFamily,
    color: TextStyles.meta.color,
  },
  completeBadge: {
    backgroundColor: Colors.success,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default ProgressIndicator;

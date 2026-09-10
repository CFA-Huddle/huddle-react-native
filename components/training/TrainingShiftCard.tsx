import Avatar from "@/components/shared/Avatar";
import TouchableCard from "@/components/ui/TouchableCard";
import { Apercu, Colors, TextStyles } from "@/constants/theme";
import { formatLongDate } from "@/utils/string";
import { StyleSheet, Text, View } from "react-native";

export type TrainingShiftTrainer = {
  firstName: string;
  avatarUrl?: string;
};

export type TrainingShift = {
  id: string;
  date: Date;
  trainers: TrainingShiftTrainer[];
};

interface TrainingShiftCardProps {
  shift: TrainingShift;
  hint?: string;
  onPress?: () => void;
}

const TrainingShiftCard = ({
  shift,
  hint = "Tap to add feedback",
  onPress,
}: TrainingShiftCardProps) => {
  const trainer = shift.trainers[0];

  return (
    <TouchableCard
      onPress={onPress ?? (() => {})}
      activeOpacity={0.6}
      style={styles.card}
    >
      <View style={styles.details}>
        <Text style={styles.date}>{formatLongDate(shift.date)}</Text>
        <Text style={styles.hint}>{hint}</Text>
      </View>
      {trainer ? (
        <View style={styles.trainer}>
          <Avatar avatarUrl={trainer.avatarUrl} size={28} />
          <Text style={styles.trainerName} numberOfLines={1}>
            {trainer.firstName}
          </Text>
        </View>
      ) : null}
    </TouchableCard>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  details: {
    flex: 1,
    gap: 10,
    justifyContent: "center",
  },
  date: {
    fontFamily: Apercu.bold,
    fontSize: TextStyles.body.fontSize,
    color: Colors.textPrimary,
    lineHeight: 18,
  },
  hint: {
    fontFamily: TextStyles.hint.fontFamily,
    fontSize: TextStyles.hint.fontSize,
    color: TextStyles.hint.color,
    letterSpacing: 0.14,
  },
  trainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  trainerName: {
    fontFamily: TextStyles.label.fontFamily,
    fontSize: TextStyles.label.fontSize,
    color: TextStyles.label.color,
  },
});

export default TrainingShiftCard;

import CheckmarkIcon from "@/assets/icons/checkmark.svg";
import Card from "@/components/ui/Card";
import TouchableCard from "@/components/ui/TouchableCard";
import { Colors, TextStyles } from "@/constants/theme";
import { Task } from "@/types/Modules";
import { StyleSheet, Text, View } from "react-native";

interface ChecklistTaskItemProps {
  item: Task;
  completed: boolean;
  onToggle?: () => void;
}

const ChecklistTaskItem = ({
  item,
  completed,
  onToggle,
}: ChecklistTaskItemProps) => {
  const content = (
    <>
      <Text style={styles.name}>{item.name}</Text>
      <View style={[styles.checkbox, completed && styles.checkboxCompleted]}>
        {completed ? (
          <CheckmarkIcon width={12} height={10} color={Colors.textInverse} />
        ) : null}
      </View>
    </>
  );

  if (!onToggle) {
    return <Card style={[styles.card, styles.staticCard]}>{content}</Card>;
  }

  return (
    <TouchableCard onPress={onToggle} activeOpacity={0.6} style={styles.card}>
      {content}
    </TouchableCard>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  staticCard: {
    padding: 20,
  },
  name: {
    flex: 1,
    fontFamily: TextStyles.body.fontFamily,
    fontSize: TextStyles.body.fontSize,
    color: TextStyles.body.color,
    lineHeight: 18,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxCompleted: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
});

export default ChecklistTaskItem;

import OpenOutlineIcon from "@/assets/icons/open-outline.svg";
import ReorderThreeOutlineIcon from "@/assets/icons/reorder-three-outline.svg";
import Card from "@/components/ui/Card";
import { Colors, TextStyles } from "@/constants/theme";
import { Task } from "@/types/Modules";
import { openSafeUrl } from "@/utils/helper";
import { removeUrlProtocol } from "@/utils/string";
import { Pressable, StyleSheet, Text, TouchableOpacity } from "react-native";

interface TaskItemProps {
  item: Task;
  onPress?: () => void;
  onLongPress?: () => void;
  onDrag?: () => void;
  isActive?: boolean;
}

export const TaskItem = ({
  item,
  onPress,
  onLongPress,
  onDrag,
  isActive,
}: TaskItemProps) => {
  return (
    <Card style={styles.taskCard}>
      <TouchableOpacity
        style={styles.content}
        activeOpacity={0.6}
        onPress={onPress}
        onLongPress={onLongPress}
        disabled={isActive}
      >
        <Text style={styles.taskNameText}>{item.name}</Text>
        {item.link_url && (
          <TouchableOpacity
            style={styles.taskLink}
            onPress={() => openSafeUrl(item.link_url!)}
            activeOpacity={0.6}
            disabled={isActive}
          >
            <OpenOutlineIcon width={18} height={18} color={Colors.accent} />
            <Text numberOfLines={1} style={styles.taskLinkText}>
              {removeUrlProtocol(item.link_url)}
            </Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>
      {onDrag && (
        <Pressable
          style={styles.dragHandle}
          onPressIn={onDrag}
          disabled={isActive}
          hitSlop={8}
          android_ripple={null}
          accessibilityRole="button"
          accessibilityLabel="Reorder item"
        >
          <ReorderThreeOutlineIcon
            width={18}
            height={18}
            color={isActive ? Colors.secondary : Colors.muted}
          />
        </Pressable>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  taskCard: {
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  content: {
    flex: 1,
    gap: 10,
    alignItems: "flex-start",
  },
  dragHandle: {
    justifyContent: "center",
    alignItems: "center",
  },
  taskNameText: {
    fontFamily: TextStyles.body.fontFamily,
    fontSize: TextStyles.body.fontSize,
    color: TextStyles.body.color,
    lineHeight: 22,
  },
  taskLink: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  taskLinkText: {
    fontFamily: TextStyles.hint.fontFamily,
    fontSize: TextStyles.hint.fontSize,
    color: Colors.accent,
    flex: 1,
  },
});

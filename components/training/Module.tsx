import CheckmarkIcon from "@/assets/icons/checkmark.svg";
import ModuleIcon from "@/components/training/ModuleIcon";
import ProgressIndicator from "@/components/ui/ProgressIndicator";
import { cardBoxShadow, Colors, TextStyles } from "@/constants/theme";
import { Module } from "@/types/Modules";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { EdgeInsets, useSafeAreaInsets } from "react-native-safe-area-context";

export const ModuleItem = ({ module, progress, onPress, onLongPress, selected }: { module: Module, progress?: number, onPress?: () => void, onLongPress?: () => void, selected?: boolean }) => {
  const styles = makeStyles(useSafeAreaInsets());

  return (
    <TouchableOpacity
      style={[styles.moduleItem, selected && styles.selectedModuleItem]}
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={!onPress && !onLongPress}
      activeOpacity={0.6}
    >
      <ModuleIcon icon={module.icon} size={40} />
      <Text style={styles.moduleTitle} numberOfLines={1}>{module.name}</Text>
      {progress != null && <ProgressIndicator progress={progress} />}
      <View style={[selected && styles.radioOuterSelected]}>
          {selected ? (
              <CheckmarkIcon width={14} height={14} color={Colors.textInverse} />
          ) : null}
      </View>
    </TouchableOpacity>
  )
}

const makeStyles = (insets: EdgeInsets) =>
    StyleSheet.create({
      moduleItem: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.card,
        paddingVertical: 14,
        paddingLeft: 20,
        paddingHorizontal: 10,
        borderRadius: 8,
        gap: 10,
        boxShadow: cardBoxShadow,
      },
      moduleTitle: {
        flex: 1,
        fontSize: TextStyles.subTitle.fontSize,
        fontFamily: TextStyles.subTitle.fontFamily,
        color: TextStyles.title.color,
      },
      selectedModuleItem: {
        boxShadow: [
          {
            offsetX: 0,
            offsetY: 0,
            blurRadius: 0,
            spreadDistance: 2,
            color: Colors.primary,
            inset: true,
          },
          {
            offsetX: 0,
            offsetY: 1,
            blurRadius: 2,
            spreadDistance: 0,
            color: "rgba(0, 0, 0, 0.05)",
          },
        ],
      },
      checkmarkIcon: {
        position: "absolute",
        right: 0,
        top: 0,
      },
      radioOuterSelected: {
          width: 22,
          height: 22,
          borderRadius: 11,
          borderWidth: 2,
          borderColor: Colors.primary,
          backgroundColor: Colors.primary,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 10,
      },
    });

import ChevronLeftIcon from "@/assets/icons/chevron-left.svg";
import PlusIcon from "@/assets/icons/plus.svg";
import Avatar from "@/components/shared/Avatar";
import RouteHeading from "@/components/shared/RouteHeading";
import AddFeedbackModal from "@/components/training/AddFeedbackModal";
import { TrainingShiftTrainer } from "@/components/training/TrainingShiftCard";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ScrollFade from "@/components/ui/ScrollFade";
import { Colors, TextStyles } from "@/constants/theme";
import { useAuthContext } from "@/context/AuthContext";
import { useLocationUser } from "@/hooks/useLocationUsers";
import { formatLongDate, formatLongDateTime } from "@/utils/string";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ShiftFeedback = {
  id: string;
  content: string;
  createdAt: Date;
  authorFirstName: string;
  authorAvatarUrl?: string;
};

const parseParam = (value?: string | string[]) =>
  Array.isArray(value) ? value[0] : value;

const parseTrainers = (value?: string | string[]): TrainingShiftTrainer[] => {
  const raw = parseParam(value);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as TrainingShiftTrainer[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const TrainingShiftFeedback = () => {
  const insets = useSafeAreaInsets();
  const addFeedbackRef = useRef<BottomSheetModal>(null);
  const [feedback, setFeedback] = useState<ShiftFeedback[]>([]);
  const { user: authUser } = useAuthContext();
  const { user } = useLocationUser(authUser?.sub);
  const { date, trainers } = useLocalSearchParams<{
    date?: string;
    trainers?: string;
  }>();

  const shiftDate = useMemo(() => {
    const value = parseParam(date);
    const parsed = value ? new Date(value) : new Date();
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [date]);

  const shiftTrainers = useMemo(() => parseTrainers(trainers), [trainers]);

  const handleAddFeedback = (content: string) => {
    setFeedback((current) => [
      {
        id: `feedback-${Date.now()}`,
        content,
        createdAt: new Date(),
        authorFirstName: user?.first_name ?? "You",
        authorAvatarUrl: user?.avatar_url ?? undefined,
      },
      ...current,
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <AddFeedbackModal
        ref={addFeedbackRef as React.RefObject<BottomSheetModal>}
        onSubmit={handleAddFeedback}
      />
      <View style={styles.header}>
        <Button
          text="Back"
          onPress={() => router.back()}
          style={styles.backButton}
          contentStyle={styles.backButtonContent}
          variant="transparent"
          iconLeft={ChevronLeftIcon}
        />
        <RouteHeading style={styles.heading}>
          {formatLongDate(shiftDate)}
        </RouteHeading>
        <View style={styles.trainersSection}>
          <Text style={[styles.sectionLabel, TextStyles.largeLabel]}>
            Trainers
          </Text>
          <View style={styles.trainerList}>
            {shiftTrainers.map((trainer, index) => (
              <View
                key={`${trainer.firstName}-${index}`}
                style={styles.trainer}
              >
                <Avatar avatarUrl={trainer.avatarUrl} size={28} />
                <Text style={styles.trainerName} numberOfLines={1}>
                  {trainer.firstName}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
      <View style={styles.feedbackSection}>
        <Text style={[styles.sectionLabel, TextStyles.largeLabel, { marginHorizontal: 20 }]}>
          Feedback
        </Text>
        <Button
          variant="secondary"
          text="Add Feedback"
          onPress={() => addFeedbackRef.current?.present()}
          iconLeft={PlusIcon}
          iconSize={11}
          style={styles.addFeedbackButton}
        />
        <ScrollFade color={Colors.background} height={16}>
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
          >
            {feedback.map((item) => (
              <Card key={item.id} style={styles.feedbackCard}>
                <View style={styles.author}>
                  <Avatar avatarUrl={item.authorAvatarUrl} size={28} />
                  <Text style={styles.authorName} numberOfLines={1}>
                    {item.authorFirstName}
                  </Text>
                </View>
                <Text style={styles.feedbackContent}>{item.content}</Text>
                <Text style={styles.feedbackDate}>
                  {formatLongDateTime(item.createdAt)}
                </Text>
              </Card>
            ))}
          </ScrollView>
        </ScrollFade>
      </View>
    </View>
  );
};

export default TrainingShiftFeedback;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
  },
  backButton: {
    marginTop: 30,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  backButtonContent: {
    paddingLeft: 0,
  },
  heading: {
    marginBottom: 16,
  },
  trainersSection: {
    gap: 10,
    marginBottom: 16,
  },
  sectionLabel: {
    marginBottom: 0,
  },
  trainerList: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 20,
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
  feedbackSection: {
    flex: 1,
  },
  list: {
    paddingTop: 16,
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    gap: 10,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  addFeedbackButton: {
    alignSelf: "stretch",
    marginTop: 16,
    marginHorizontal: 20,
  },
  feedbackCard: {
    padding: 15,
    gap: 9,
  },
  feedbackContent: {
    fontFamily: TextStyles.body.fontFamily,
    fontSize: TextStyles.body.fontSize,
    color: TextStyles.body.color,
    lineHeight: 22,
  },
  feedbackDate: {
    fontFamily: TextStyles.meta.fontFamily,
    fontSize: TextStyles.meta.fontSize,
    color: TextStyles.meta.color,
  },
  author: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  authorName: {
    fontFamily: TextStyles.label.fontFamily,
    fontSize: TextStyles.label.fontSize,
    color: TextStyles.label.color,
  },
});

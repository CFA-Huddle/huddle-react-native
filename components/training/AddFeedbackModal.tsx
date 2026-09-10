import BottomModal from "@/components/ui/BottomModal";
import TextField from "@/components/ui/TextField";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { useState } from "react";
import { Keyboard, StyleSheet } from "react-native";

interface AddFeedbackModalProps {
  ref: React.RefObject<BottomSheetModal>;
  onSubmit: (content: string) => void;
}

export default function AddFeedbackModal({
  ref,
  onSubmit,
}: AddFeedbackModalProps) {
  const [content, setContent] = useState("");

  const reset = () => {
    setContent("");
  };

  const handleSave = () => {
    const trimmed = content.trim();
    if (!trimmed) return;

    Keyboard.dismiss();
    onSubmit(trimmed);
    ref.current?.dismiss();
    reset();
  };

  return (
    <BottomModal
      ref={ref}
      headerText="Add Feedback"
      closeButtonText="Submit"
      onSave={handleSave}
      onClose={reset}
      dismissOnSave={false}
      saveDisabled={!content.trim()}
      handleSheetChanges={(index) => {
        if (index === -1) reset();
      }}
    >
      <TextField
        inBottomSheet
        multiline
        value={content}
        onChangeText={setContent}
        placeholder="Type something..."
        textAlignVertical="top"
        containerStyle={styles.field}
        inputContainerStyle={styles.inputContainer}
        style={styles.input}
      />
    </BottomModal>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 0,
    width: "100%",
    alignSelf: "stretch",
  },
  inputContainer: {
    height: 216,
    alignItems: "flex-start",
  },
  input: {
    height: "100%",
    padding: 20,
  },
});

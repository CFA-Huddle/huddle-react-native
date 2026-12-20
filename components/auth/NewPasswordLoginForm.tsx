import ErrorModal from "@/components/shared/ErrorModal";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import TextField from "@/components/ui/TextField";
import { Apercu, Colors } from "@/constants/theme";
import { useAuthContext } from "@/context/AuthContext";
import { useLoginNewPassword } from "@/hooks/useAuth";
import {
  enterAppAfterAutofillRelease,
  releasePasswordAutofill,
} from "@/utils/releasePasswordAutofill";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Keyboard, StyleSheet, Text, TextInputInstance, View } from "react-native";

type NewPasswordLoginFormValues = {
  newPassword: string;
  repeatedNewPassword: string;
};

const NewPasswordLoginForm = () => {
  const router = useRouter();
  const { setIsLoggedIn } = useAuthContext();
  const { mutate: login, isPending } = useLoginNewPassword();
  const [error, setError] = useState("");
  const [autofillEnabled, setAutofillEnabled] = useState(true);
  const [shouldEnterApp, setShouldEnterApp] = useState(false);
  const newPasswordRef = useRef<TextInputInstance>(null);
  const repeatedPasswordRef = useRef<TextInputInstance>(null);

  useEffect(() => {
    if (!shouldEnterApp || autofillEnabled) return;
    const timeout = enterAppAfterAutofillRelease(() => setIsLoggedIn(true));
    return () => clearTimeout(timeout);
  }, [autofillEnabled, setIsLoggedIn, shouldEnterApp]);

  const {
    control,
    handleSubmit,
    watch,
    setError: setFieldError,
    clearErrors,
    formState: { isValid, errors, isDirty },
  } = useForm<NewPasswordLoginFormValues>({
    defaultValues: { newPassword: "", repeatedNewPassword: "" },
    reValidateMode: "onSubmit",
  });

  const password = watch("newPassword");

  const onSubmit = ({
    newPassword,
    repeatedNewPassword,
  }: NewPasswordLoginFormValues) => {
    Keyboard.dismiss();
    login(
      { newPassword },
      {
        onSuccess: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          releasePasswordAutofill([
            newPasswordRef.current,
            repeatedPasswordRef.current,
          ]);
          setAutofillEnabled(false);
          setShouldEnterApp(true);
        },
        onError: (error: Error) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          switch (error.name) {
            case "InvalidPasswordException":
              setFieldError("newPassword", {
                message: error.message.replace(
                  "Password does not conform to policy: ",
                  "",
                ),
              });
              break;

            default:
              setError(error.name);
              console.log(error);
          }
        },
      },
    );
  };

  const handleGoBack = () => {
    router.back();
  };

  return (
    <>
      <Spinner isVisible={isPending} />
      <ErrorModal
        errorCode={error}
        visible={!!error}
        onClose={() => setError("")}
      />
      <View style={styles.container}>
        <Text style={styles.title}>Welcome!</Text>
        <Text style={styles.subtitle}>Let’s create a new password for you</Text>
        <View>
          <Controller
            control={control}
            name="newPassword"
            rules={{ required: "Password is required" }}
            render={({ field: { onChange, value } }) => (
              <TextField
                ref={newPasswordRef}
                label="New Password"
                placeholder="Enter a new password"
                value={value}
                onChangeText={(text) => {
                  onChange(text);
                  if (errors.newPassword) {
                    clearErrors("newPassword");
                  }
                }}
                error={errors.newPassword?.message}
                textContentType={autofillEnabled ? "newPassword" : "none"}
                autoCorrect={false}
                autoComplete={autofillEnabled ? "password-new" : "off"}
                secureTextEntry={true}
              />
            )}
          />
          <Controller
            control={control}
            name="repeatedNewPassword"
            rules={{
              required: "New Password",
              validate: (value) =>
                value === password || "Passwords do not match",
            }}
            render={({ field: { onChange, value } }) => (
              <TextField
                ref={repeatedPasswordRef}
                label="Confirm New Password"
                placeholder="Re-enter your new password"
                value={value}
                onChangeText={(text) => {
                  onChange(text);
                  if (errors.repeatedNewPassword) {
                    clearErrors("repeatedNewPassword");
                  }
                }}
                error={errors.newPassword?.message}
                textContentType={autofillEnabled ? "newPassword" : "none"}
                autoCorrect={false}
                autoComplete={autofillEnabled ? "password-new" : "off"}
                secureTextEntry={true}
              />
            )}
          />
        </View>
        <View style={styles.buttonGroup}>
          <Button
            text="Continue"
            disabled={!isDirty || isPending || !isValid}
            onPress={() => {
              handleSubmit(onSubmit)();
            }}
          />
          <Button text="Go Back" variant="secondary" onPress={handleGoBack} />
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 40,
    gap: 10,
  },
  title: {
    fontSize: 32,
    fontFamily: Apercu.bold,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 18,
    fontFamily: Apercu.medium,
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  buttonGroup: {
    gap: 10,
  },
});

export default NewPasswordLoginForm;

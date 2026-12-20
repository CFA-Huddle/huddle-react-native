import { Keyboard } from "react-native";

const AUTOFILL_RELEASE_MS = 150;

export type BlurrableField = {
  blur: () => void;
};

export function releasePasswordAutofill(
  fields: (BlurrableField | null | undefined)[],
) {
  for (const field of fields) {
    field?.blur();
  }
  Keyboard.dismiss();
}

export function enterAppAfterAutofillRelease(enterApp: () => void) {
  return setTimeout(enterApp, AUTOFILL_RELEASE_MS);
}

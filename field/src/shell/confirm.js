// Alert.alert with buttons, also on the web. React Native's Alert does nothing in a browser, so
// there the question goes to window.confirm (OK = the last non-cancel button) or window.alert.
import { Alert, Platform } from "react-native";

function alert(title, message, buttons) {
  if (Platform.OS !== "web") {
    Alert.alert(title, message, buttons);
    return;
  }
  const text = [title, message].filter(Boolean).join("\n\n");
  const list = buttons || [];
  const cancel = list.find((b) => b.style === "cancel");
  const actions = list.filter((b) => b.style !== "cancel");
  if (actions.length === 0) {
    window.alert(text);
    list[0]?.onPress?.();
    return;
  }
  if (actions.length === 1 && !cancel) {
    window.alert(text);
    actions[0].onPress?.();
    return;
  }
  const chosen = actions[actions.length - 1];
  if (window.confirm(`${text}\n\nOK: ${chosen.text}`)) chosen.onPress?.();
  else cancel?.onPress?.();
}

export default { alert };

import { Platform, useWindowDimensions } from "react-native";

export function useTabletWork() {
  const { width, height } = useWindowDimensions();
  return Platform.OS === "android" && Math.min(width, height) >= 600;
}

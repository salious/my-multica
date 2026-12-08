import { Image } from "react-native";

export function AgentHomeLogo({ size }: { size: number }) {
  return (
    <Image
      source={require("../../assets/agent-home.png")}
      accessible={false}
      style={{ width: size, height: size, borderRadius: size * 0.23 }}
    />
  );
}

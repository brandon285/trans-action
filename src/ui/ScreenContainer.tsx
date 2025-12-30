import React from "react";
import { useTheme } from "../theme/useTheme";

interface ScreenContainerProps {
  children: React.ReactNode;
  align?: "center" | "start" | "end";
  justify?: "center" | "start" | "end";
}

export default function ScreenContainer({
  children,
  align = "center",
  justify = "center",
}: ScreenContainerProps) {
  const { colors } = useTheme();
  return (
    <div
      style={{
        minHeight: "100vh",
        minWidth: "100vw",
        width: "100vw",
        height: "100vh",
        display: "flex",
        alignItems: align,
        justifyContent: justify,
        background: colors.background,
        color: colors.onBackground,
        textAlign: "center",
        overflowX: "hidden",
        overflowY: "auto",
      }}
    >
      {children}
    </div>
  );
}

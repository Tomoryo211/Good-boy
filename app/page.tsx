"use client";

import { useState } from "react";
import Attention from "./components/attention/attention";
import HorizontalScrollGame from "./components/horizontal-scroll/horizontal-scroll";
import Title from "./components/title/title";

export default function Home() {
  const [screen, setScreen] = useState<"title" | "attention" | "game">("title");

  if (screen === "attention") {
    return <Attention onContinue={() => setScreen("game")} />;
  }

  if (screen === "game") {
    return <HorizontalScrollGame onReturnToTitle={() => setScreen("title")} />;
  }

  return <Title onStart={() => setScreen("attention")} />;
}

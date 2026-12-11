"use client";

import { useState } from "react";
import Attention from "./components/attention/attention";
import Title from "./components/title/title";

export default function Home() {
  const [showAttention, setShowAttention] = useState(false);

  return showAttention ? (
    <Attention />
  ) : (
    <Title onStart={() => setShowAttention(true)} />
  );
}

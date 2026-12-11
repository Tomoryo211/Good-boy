"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import "./horizontal-scroll.css";

type Direction = "left" | "right";

type HorizontalScrollGameProps = {
  onReturnToTitle: () => void;
};

export default function HorizontalScrollGame({
  onReturnToTitle,
}: HorizontalScrollGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ending, setEnding] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) return;

    const background = new Image();
    background.src = "/background.png";

    const playerImage = new Image();
    playerImage.src = "/inu.png";

    const playerLeftImage = new Image();
    playerLeftImage.src = "/inu%20left.png";

    const keyImage = new Image();
    keyImage.src = "/key.png";

    const world = { width: canvas.width };
    const player = { x: 100, y: 700, width: 120, height: 180, speed: 12 };
    const item = { x: 0, y: 760, width: 82, height: 120, visible: true };
    const camera = { x: 0 };
    const keys: Record<Direction, boolean> = { left: false, right: false };
    let facingLeft = false;
    let hasKey = false;
    let returned = false;
    let ended = false;
    let frame = 0;

    const setKey = (direction: Direction, value: boolean) => {
      keys[direction] = value;
    };

    const keyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        setKey("left", true);
      }
      if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
        setKey("right", true);
      }
      if (event.key.startsWith("Arrow")) event.preventDefault();
    };

    const keyUp = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        setKey("left", false);
      }
      if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
        setKey("right", false);
      }
    };

    const clearKeys = () => {
      keys.left = false;
      keys.right = false;
    };

    const placeItemAtWorldEnd = () => {
      item.x = world.width - item.width - 100;
    };

    const onBackgroundLoad = () => {
      world.width = Math.max(canvas.width, background.naturalWidth);
      placeItemAtWorldEnd();
    };

    const onKeyImageLoad = () => {
      item.width = (item.height * keyImage.naturalWidth) / keyImage.naturalHeight;
      placeItemAtWorldEnd();
    };

    background.addEventListener("load", onBackgroundLoad);
    keyImage.addEventListener("load", onKeyImageLoad);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    window.addEventListener("blur", clearKeys);

    const draw = () => {
      if (!ended) {
        if (keys.left && !keys.right) facingLeft = true;
        if (keys.right && !keys.left) facingLeft = false;

        if (keys.left) player.x -= player.speed;
        if (keys.right) player.x += player.speed;

        player.x = Math.max(0, Math.min(world.width - player.width, player.x));
        camera.x = Math.max(
          0,
          Math.min(world.width - canvas.width, player.x - canvas.width * 0.4),
        );

        const touchingItem =
          player.x < item.x + item.width &&
          player.x + player.width > item.x &&
          player.y < item.y + item.height &&
          player.y + player.height > item.y;

        if (item.visible && touchingItem) {
          item.visible = false;
          hasKey = true;
        }

        if (hasKey && player.x <= 100 + player.speed) returned = true;
        if (returned && keys.left && player.x <= 20) {
          ended = true;
          setEnding(true);
        }
      }

      context.clearRect(0, 0, canvas.width, canvas.height);

      if (background.complete && background.naturalWidth) {
        context.drawImage(background, -camera.x, 0);
      }
      if (item.visible && keyImage.complete && keyImage.naturalWidth) {
        context.drawImage(
          keyImage,
          item.x - camera.x,
          item.y,
          item.width,
          item.height,
        );
      }
      const currentPlayerImage =
        facingLeft && playerLeftImage.complete && playerLeftImage.naturalWidth
          ? playerLeftImage
          : playerImage;

      if (currentPlayerImage.complete && currentPlayerImage.naturalWidth) {
        context.drawImage(
          currentPlayerImage,
          player.x - camera.x,
          player.y,
          player.width,
          player.height,
        );
      }

      if (returned && !ended) {
        const pulse = 0.65 + Math.sin(performance.now() / 220) * 0.2;
        const glow = context.createRadialGradient(20, 760, 8, 20, 760, 420);
        glow.addColorStop(0, `rgba(255,245,170,${pulse})`);
        glow.addColorStop(0.25, `rgba(255,220,100,${pulse * 0.45})`);
        glow.addColorStop(1, "rgba(255,220,100,0)");
        context.fillStyle = glow;
        context.fillRect(0, 300, 440, 650);
      }

      if (hasKey) {
        const message = "🔑 鍵を手に入れた！";
        context.font = "32px sans-serif";
        const width = context.measureText(message).width + 48;
        context.fillStyle = "rgba(0,0,0,.7)";
        context.fillRect(24, 24, width, 64);
        context.fillStyle = "#fff";
        context.fillText(message, 40, 68);
      }

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      background.removeEventListener("load", onBackgroundLoad);
      keyImage.removeEventListener("load", onKeyImageLoad);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", clearKeys);
    };
  }, []);

  const bindPointer = (direction: Direction) => {
    const key = direction === "left" ? "ArrowLeft" : "ArrowRight";
    const dispatchKey = (type: "keydown" | "keyup") => {
      window.dispatchEvent(new KeyboardEvent(type, { key }));
    };

    return {
      onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        dispatchKey("keydown");
      },
      onPointerUp: () => dispatchKey("keyup"),
      onPointerCancel: () => dispatchKey("keyup"),
    };
  };

  return (
    <main className="game-wrap">
      <canvas
        ref={canvasRef}
        className="game-canvas"
        width={1920}
        height={1080}
        aria-label="横スクロールゲーム"
      />
      <div className="game-controls" aria-label="移動方法">
        <button type="button" aria-label="左に移動" {...bindPointer("left")}>
          ←
        </button>
        <button type="button" aria-label="右に移動" {...bindPointer("right")}>
          →
        </button>
      </div>
      {ending && (
        <section className="game-ending" aria-label="シークレットエンド">
          <img
            src="/SECRET_END.png"
            alt="シークレットエンド"
          />
          <button type="button" onClick={onReturnToTitle}>
            タイトルへ
          </button>
        </section>
      )}
    </main>
  );
}

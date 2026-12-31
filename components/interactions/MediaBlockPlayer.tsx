"use client";

import { useEffect, useRef } from "react";
import type { MediaItem } from "@/lib/types";
import { useSiteState } from "./HomeProvider";
import ProjectModelCanvas from "@/components/scenes/ProjectModelCanvas";

export interface MediaBlockPlayerProps {
  media: MediaItem;
  isShowreel?: boolean;
}

export default function MediaBlockPlayer({ media, isShowreel = false }: MediaBlockPlayerProps) {
  const { setCursor } = useSiteState();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  const handleEnter = () => {
    setCursor(isShowreel ? "Play" : "Discover", false, false);
  };
  const handleLeave = () => {
    setCursor(null);
  };

  if (media.kind === "glb") {
    return (
      <ProjectModelCanvas
        src={media.src}
        className={media.className}
        onHover={(hovering) => setCursor(hovering ? "Discover" : null, false, false)}
      />
    );
  }

  if (media.kind === "video") {
    return (
      <div
        ref={wrapRef}
        className={media.className}
        style={{
          opacity: 1,
          pointerEvents: "auto",
          overflow: "hidden",
          cursor: "pointer",
          aspectRatio: `${media.width} / ${media.height}`,
        }}
        data-v-9333bfec=""
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
      >
        <video
          ref={videoRef}
          src={media.src}
          width={media.width}
          height={media.height}
          muted
          loop
          playsInline
          preload="none"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            transition: "transform 0.9s cubic-bezier(0.2, 0, 0, 1)",
          }}
        />
      </div>
    );
  }

  return (
    <img
      className={media.className}
      src={media.src}
      width={media.width}
      height={media.height}
      alt=""
      loading="lazy"
      style={{
        opacity: 1,
        pointerEvents: "auto",
        cursor: "pointer",
        display: "block",
        objectFit: "cover",
      }}
      data-v-9333bfec=""
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    />
  );
}

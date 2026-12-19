import Image from "next/image";
import { cn } from "@/lib/utils";
import styles from "@/components/observatory-plate.module.css";

export type ObservatoryPlateName =
  | "chip"
  | "dish"
  | "lens"
  | "journal"
  | "telescope"
  | "moon"
  | "network"
  | "bootkit";

export interface ObservatoryPlateProps {
  name: ObservatoryPlateName;
  className?: string;
  priority?: boolean;
  tone?: "default" | "atlas";
}

export function ObservatoryPlate({
  name,
  className,
  priority = false,
  tone = "default",
}: ObservatoryPlateProps) {
  const isAtlas = tone === "atlas";

  return (
    <Image
      unoptimized
      src={`/plates/${name}.webp`}
      alt=""
      aria-hidden="true"
      width={512}
      height={512}
      decoding="async"
      loading={priority || isAtlas ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      className={cn(styles.plate, isAtlas && styles.plateAtlas, className)}
    />
  );
}

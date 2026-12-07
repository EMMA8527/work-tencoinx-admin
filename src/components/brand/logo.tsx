import Image from "next/image";
import { cn } from "@/lib/utils";

const SRC = "/brand/tcx-logo.png";

export function BrandLogo({
  size = 36,
  className,
  priority = false,
}: {
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={SRC}
      alt="TENCOINX"
      width={size}
      height={size}
      priority={priority}
      className={cn("shrink-0 object-contain drop-shadow-sm", className)}
    />
  );
}

export function BrandMark({
  size = "md",
  showWordmark = true,
  className,
  priority = false,
}: {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
  priority?: boolean;
}) {
  const dims = { sm: 28, md: 36, lg: 56 }[size];
  const title = { sm: "text-xs", md: "text-sm", lg: "text-xl" }[size];

  return (
    <div className={cn("flex items-center gap-2.5 sm:gap-3", className)}>
      <BrandLogo size={dims} priority={priority} />
      {showWordmark ? (
        <div className="min-w-0">
          <p className={cn("font-semibold tracking-[0.16em] text-gold", title)}>TENCOINX</p>
          {size !== "sm" ? (
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Admin Console</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

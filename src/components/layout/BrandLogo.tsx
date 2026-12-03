import Image from "next/image";

interface BrandLogoProps {
  className?: string;
  height?: number;
  src?: string;
}

export function BrandLogo({
  className = "",
  height = 48,
  src = "/images/logo.png",
}: BrandLogoProps) {
  return (
    <Image
      src={src || "/images/logo.png"}
      alt="Dollars Bijoux - DB Industrie"
      width={Math.round(height * 2.9)}
      height={height}
      priority
      style={{ width: "auto", height: `${height}px` }}
      className={`object-contain ${className}`.trim()}
    />
  );
}

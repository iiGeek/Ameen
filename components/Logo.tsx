import { SunsetMark } from "./SunsetMark";

export function LogoMark({
  size = 32,
  tone = "light",
  className,
}: {
  size?: number;
  tone?: "light" | "dark";
  className?: string;
}) {
  return <SunsetMark size={size} dark={tone === "dark"} className={className} />;
}

export function Wordmark({ locale }: { locale: "ar" | "en" }) {
  return locale === "ar" ? (
    <span lang="ar" className="wordmark font-arabic text-[1.55rem] leading-none">
      آمين
    </span>
  ) : (
    <span className="accent text-[1.45rem] leading-none text-[#f6e2b8]">Ameen</span>
  );
}

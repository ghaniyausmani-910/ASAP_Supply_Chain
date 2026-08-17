import Link from "next/link";
import Icon from "./Icon";

// Square CTA. variant: primary (forest+cream on light, solid lime on dark) | ghost (outlined). Renders a
// Next <Link> when `href` is set, else a <button>. Arrow appended for primary.

const VARIANTS = {
  primary: "btn btn-primary",
  ghost: "btn btn-ghost",
};

export default function Button({
  href,
  variant = "primary",
  size,
  className = "",
  children,
  withArrow = false,
  ...rest
}) {
  const cls = [VARIANTS[variant] || VARIANTS.primary, size === "sm" && "btn-sm", className]
    .filter(Boolean)
    .join(" ");
  const content = (
    <>
      {children}
      {withArrow && <Icon name="arrow" size={16} />}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={cls} {...rest}>
        {content}
      </Link>
    );
  }
  return (
    <button className={cls} {...rest}>
      {content}
    </button>
  );
}

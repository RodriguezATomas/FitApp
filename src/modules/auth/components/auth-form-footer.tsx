import Link from "next/link";

export function AuthFormFooter({
  text,
  linkLabel,
  href,
}: {
  text: string;
  linkLabel: string;
  href: string;
}) {
  return (
    <p className="text-muted text-center text-sm">
      {text}{" "}
      <Link href={href} className="text-primary font-semibold underline-offset-2 hover:underline">
        {linkLabel}
      </Link>
    </p>
  );
}

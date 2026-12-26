import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function SectionHeading({
  eyebrow,
  title,
  text,
  action,
  center = false,
}) {
  return (
    <div
      className={`mb-10 flex flex-wrap items-end justify-between gap-4 ${center ? "flex-col items-center text-center" : ""}`}
    >
      <div className={center ? "mx-auto max-w-2xl" : "max-w-2xl"}>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {title}
        </h2>
        {text && <p className="mt-3 text-stone">{text}</p>}
      </div>
      {action && (
        <Link
          to={action.to}
          className="group inline-flex items-center gap-2 text-sm font-medium text-oak-dark hover:text-walnut"
        >
          {action.label}
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      )}
    </div>
  );
}

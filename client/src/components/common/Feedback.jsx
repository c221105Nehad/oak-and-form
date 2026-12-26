import { AlertCircle } from "lucide-react";
import Button from "./Button";
import Spinner from "./Spinner";

export { Spinner };

export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center text-oak-dark">
      <Spinner />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center">
      {Icon && (
        <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-sand text-oak-dark">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <h2 className="text-2xl font-semibold">{title}</h2>
      {text && <p className="mt-2 text-stone">{text}</p>}
      {children && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {children}
        </div>
      )}
    </div>
  );
}

export function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center px-4 py-12 text-center"
    >
      <AlertCircle className="mb-3 h-8 w-8 text-red-700" aria-hidden="true" />
      <p className="text-charcoal">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}


import type { ReactNode } from "react";

type XSectionProps = {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  gap?: "small" | "medium" | "large";
};

export default function XSection({
  title,
  description,
  action,
  children,
  className = "",
  gap = "medium",
}: XSectionProps) {
  return (
    <section className={`x-section x-section--${gap} ${className}`}>
      {(title || description || action) && (
        <header className="x-section__header">
          <div className="x-section__heading">
            {title && <h2 className="x-section__title">{title}</h2>}
            {description && (
              <p className="x-section__description">{description}</p>
            )}
          </div>

          {action && <div className="x-section__action">{action}</div>}
        </header>
      )}

      <div className="x-section__content">{children}</div>
    </section>
  );
}

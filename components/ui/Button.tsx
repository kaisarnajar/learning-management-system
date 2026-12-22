import * as React from "react";
import { cn } from "@/utils/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "destructive" | "outline" | "ghost" | "link";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading = false, children, disabled, ...props }, ref) => {
    
    // Base styles applied to all buttons
    const baseStyles = "inline-flex items-center justify-center whitespace-nowrap rounded-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50";

    // Variant styles
    const variants = {
      primary: "bg-primary-solid text-white shadow-sm hover:bg-primary-solid-hover",
      secondary: "bg-accent-muted text-primary hover:bg-accent-muted/70",
      destructive: "border border-destructive-text/20 bg-destructive-bg text-destructive-text shadow-sm hover:bg-destructive-bg/80",
      outline: "border border-border bg-surface text-foreground shadow-sm hover:border-primary/40 hover:bg-accent-muted/50",
      ghost: "text-foreground hover:bg-accent-muted/60",
      link: "text-primary underline-offset-4 hover:underline",
    };

    // Size styles
    const sizes = {
      sm: "min-h-9 rounded-md px-3 text-xs",
      md: "min-h-11 px-4 py-2 text-sm",
      lg: "min-h-12 px-7 text-base",
      icon: "h-11 w-11",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button };

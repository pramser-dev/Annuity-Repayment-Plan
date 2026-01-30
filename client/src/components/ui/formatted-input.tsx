import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FormattedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  startAdornment?: React.ReactNode;
  endAdornment?: React.ReactNode;
}

const FormattedInput = React.forwardRef<HTMLInputElement, FormattedInputProps>(
  ({ className, startAdornment, endAdornment, ...props }, ref) => {
    return (
      <div className="relative flex items-center w-full">
        {startAdornment && (
          <div className="absolute left-3 text-muted-foreground pointer-events-none select-none flex items-center justify-center">
            {startAdornment}
          </div>
        )}
        <Input
          ref={ref}
          className={cn(
            startAdornment && "pl-8",
            endAdornment && "pr-8",
            className
          )}
          {...props}
        />
        {endAdornment && (
          <div className="absolute right-3 text-muted-foreground pointer-events-none select-none flex items-center justify-center">
            {endAdornment}
          </div>
        )}
      </div>
    );
  }
);
FormattedInput.displayName = "FormattedInput";

export { FormattedInput };

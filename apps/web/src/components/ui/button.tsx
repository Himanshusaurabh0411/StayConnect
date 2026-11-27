import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164E3B] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer shadow-[0_4px_20px_-4px_rgba(22,78,59,0.08)]",
  {
    variants: {
      variant: {
        default: "bg-[#164E3B] text-white hover:bg-[#103C2E] shadow-2xs hover:shadow-md",
        secondary: "bg-[#F4A261] text-[#202520] hover:bg-[#E78A42] font-bold shadow-2xs hover:shadow-md",
        soft: "bg-[#E7F0E8] text-[#164E3B] hover:bg-[#D5E6D7] font-bold shadow-none",
        outline: "border border-[#E5E7EB] bg-white hover:bg-[#FAF9F6] hover:border-slate-300 text-[#202520] shadow-2xs",
        ghost: "hover:bg-[#E7F0E8]/60 text-[#202520] shadow-none",
        link: "text-[#164E3B] underline-offset-4 hover:underline shadow-none",
        destructive: "bg-[#DC2626] text-white hover:bg-[#B91C1C] shadow-2xs",
      },
      size: {
        default: "h-10 px-4 py-2 rounded-xl",
        sm: "h-8.5 rounded-lg px-3 text-xs font-bold",
        lg: "h-11 rounded-xl px-6 text-sm font-bold",
        xl: "h-12 rounded-xl px-8 text-base font-extrabold",
        icon: "h-10 w-10 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

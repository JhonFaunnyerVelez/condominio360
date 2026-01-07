import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"

import { cn } from "../../lib/utils"

const TooltipProvider = TooltipPrimitive.Provider

const Tooltip = TooltipPrimitive.Root

const TooltipTrigger = TooltipPrimitive.Trigger

// Set default delay duration to make tooltips appear faster
const TOOLTIP_DELAY = 100; // milliseconds

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Content
    ref={ref}
    sideOffset={sideOffset}
    className={cn(
      "z-50 overflow-hidden rounded-md bg-white border border-gray-200 shadow-lg text-xs text-gray-50 animate-in fade-in-0 zoom-in-95 duration-100 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1",
      className
    )}
    {...props}
  />
))
TooltipContent.displayName = TooltipPrimitive.Content.displayName

// Export components with default props
const TooltipWithDelay = ({
  children,
  delayDuration = TOOLTIP_DELAY,
  ...props
}: React.ComponentProps<typeof Tooltip>) => (
  <Tooltip delayDuration={delayDuration} {...props}>
    {children}
  </Tooltip>
);

export { TooltipWithDelay as Tooltip, TooltipTrigger, TooltipContent, TooltipProvider, TOOLTIP_DELAY }

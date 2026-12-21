"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { cn } from "@/lib/utils";
import { metadataString } from "@/lib/metadata";
import { Circle, LoaderCircle, X } from "lucide-react";
import { SelectSubscription } from "@/lib/drizzle/schema";
import { ProductListResponse } from "dodopayments/resources/index.mjs";
import TailwindBadge from "../ui/tailwind-badge";

export interface CancelSubscriptionDialogProps {
  title: string;
  description: string;
  plan: SelectSubscription | null;
  triggerButtonText?: string;
  leftPanelImageUrl?: string;
  warningTitle?: string;
  warningText?: string;
  keepButtonText?: string;
  continueButtonText?: string;
  finalTitle?: string;
  finalSubtitle?: string;
  finalWarningText?: string;
  goBackButtonText?: string;
  confirmButtonText?: string;
  onCancel: (planId: string) => Promise<void> | void;
  onKeepSubscription?: (planId: string) => Promise<void> | void;
  onDialogClose?: () => void;
  className?: string;
  products: ProductListResponse[];
}

export function CancelSubscriptionDialog({
  title,
  description,
  plan,
  triggerButtonText,
  leftPanelImageUrl,
  warningTitle,
  warningText,
  keepButtonText,
  continueButtonText,
  finalTitle,
  finalSubtitle,
  finalWarningText,
  goBackButtonText,
  confirmButtonText,
  onCancel,
  onKeepSubscription,
  onDialogClose,
  className,
  products,
}: CancelSubscriptionDialogProps) {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentPlanDetails = products.find(
    (product) => product.product_id === plan?.productId
  );

  const handleContinueCancellation = () => {
    setShowConfirmation(true);
    setError(null);
  };

  const handleConfirmCancellation = async () => {
    try {
      setIsLoading(true);
      setError(null);
      if (plan) {
        await onCancel(plan.subscriptionId);
      }
      handleDialogClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to cancel subscription"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeepSubscription = async () => {
    try {
      setIsLoading(true);
      setError(null);
      if (onKeepSubscription && plan) {
        await onKeepSubscription(plan.subscriptionId);
      }
      handleDialogClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to keep subscription"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDialogClose = () => {
    setIsOpen(false);
    setShowConfirmation(false);
    setError(null);
    setIsLoading(false);
    onDialogClose?.();
  };

  const handleGoBack = () => {
    setShowConfirmation(false);
    setError(null);
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;

      if (event.key === "Escape") {
        event.preventDefault();
        handleDialogClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (open) {
          setIsOpen(true);
        } else {
          handleDialogClose();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          size="sm"
          className="rounded-xl"
          disabled={!!plan?.cancelAtNextBillingDate}
          variant="outline"
        >
          Cancel Subscription
        </Button>
      </DialogTrigger>
      <DialogContent
        className={cn(
          " flex flex-col md:flex-row p-0 overflow-hidden text-foreground ",
          leftPanelImageUrl ? "" : "sm:max-w-[500px]",
          className
        )}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogClose
          className="absolute right-4 top-4 z-10 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
          onClick={handleDialogClose}
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </DialogClose>

        <div className={cn("py-6 px-4 flex flex-col gap-4")}>
          <div className="flex flex-col gap-2 text-center md:text-left">
            <h2 className="md:text-2xl text-xl font-semibold">{title}</h2>
            <p className="md:text-sm text-xs text-muted-foreground">
              {description}
            </p>
            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}
          </div>

          {/* Plan Details */}
          {!showConfirmation && (
            <div className="flex flex-col gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-lg">
                    {currentPlanDetails?.name} Plan
                  </span>
                  <span className="text-sm text-muted-foreground">
                    Current subscription
                  </span>
                </div>
                <TailwindBadge
                  variant={currentPlanDetails?.price ? "green" : "default"}
                >
                  {currentPlanDetails?.price
                    ? `$${Number(currentPlanDetails?.price) / 100}`
                    : "Free"}
                </TailwindBadge>
              </div>
              <div className="flex flex-col gap-2">
                {plan &&
                  JSON.parse(metadataString(currentPlanDetails?.metadata, "features") || "[]").map(
                    (feature: string, index: number) => (
                      <div key={index} className="flex items-center gap-2">
                        <Circle className="w-2 h-2 fill-primary text-primary" />
                        <span className="text-sm text-muted-foreground">
                          {feature}
                        </span>
                      </div>
                    )
                  )}
              </div>
            </div>
          )}

          {/* Warning Section */}
          {!showConfirmation && (warningTitle || warningText) && (
            <div className="p-4 bg-muted/30 border border-border rounded-lg">
              {warningTitle && (
                <h3 className="font-semibold text-foreground mb-2">
                  {warningTitle}
                </h3>
              )}
              {warningText && (
                <p className="text-sm text-muted-foreground">{warningText}</p>
              )}
            </div>
          )}
          {/* Action Buttons */}
          {!showConfirmation ? (
            <div className="flex flex-col sm:flex-row gap-3 mt-auto">
              <Button
                className="flex-1"
                onClick={handleKeepSubscription}
                disabled={isLoading}
              >
                {isLoading
                  ? "Processing..."
                  : keepButtonText || "Keep My Subscription"}
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                onClick={handleContinueCancellation}
                disabled={isLoading}
              >
                {continueButtonText || "Continue Cancellation"}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-4 mt-auto">
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <h3 className="font-semibold mb-2 text-foreground">
                  {finalTitle || "Final Confirmation"}
                </h3>
                <p className="text-sm text-muted-foreground mb-2">
                  {finalSubtitle ||
                    "Are you sure you want to cancel your subscription?"}
                </p>
                <p className="text-sm text-destructive">
                  {finalWarningText ||
                    "This action cannot be undone and you'll lose access to all premium features."}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleGoBack}
                  disabled={isLoading}
                >
                  {goBackButtonText || "Go Back"}
                </Button>
                <Button
                  variant={isLoading ? "secondary" : "destructive"}
                  className="flex-1"
                  onClick={handleConfirmCancellation}
                  disabled={isLoading}
                >
                  {isLoading && (
                    <LoaderCircle className="size-4 animate-spin text-muted-foreground dark:text-muted-foreground" />
                  )}
                  {confirmButtonText || "Yes, Cancel Subscription"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

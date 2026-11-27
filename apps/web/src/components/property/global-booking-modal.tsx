"use client";

import * as React from "react";
import { useShortlist } from "@/context/shortlist-context";
import { ScheduleVisitModal } from "@/components/property/schedule-visit-modal";

export function GlobalBookingModal() {
  const { bookingProperty, closeBookingModal } = useShortlist();

  if (!bookingProperty) return null;

  return (
    <ScheduleVisitModal
      property={bookingProperty}
      isOpen={Boolean(bookingProperty)}
      onClose={closeBookingModal}
    />
  );
}

"use client";

import * as React from "react";

interface PropertySkeletonProps {
  layout?: "horizontal" | "vertical";
  count?: number;
}

export function PropertySkeleton({
  layout = "horizontal",
  count = 3,
}: PropertySkeletonProps) {
  const isHorizontal = layout === "horizontal";

  return (
    <div className={isHorizontal ? "space-y-4" : "grid grid-cols-1 sm:grid-cols-2 gap-4"}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden shadow-xs ${
            isHorizontal ? "flex flex-col sm:flex-row" : "flex flex-col"
          }`}
        >
          {/* Photo Shimmer Block */}
          <div
            className={`skeleton-shimmer shrink-0 ${
              isHorizontal
                ? "w-full sm:w-[220px] lg:w-[240px] aspect-[16/10] sm:aspect-auto sm:min-h-[180px]"
                : "w-full aspect-[16/10]"
            }`}
          />

          {/* Details Shimmer Block */}
          <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="h-4 w-48 rounded-lg skeleton-shimmer" />
                <div className="h-4 w-20 rounded-full skeleton-shimmer" />
              </div>
              <div className="h-3 w-36 rounded-md skeleton-shimmer" />
              <div className="h-3 w-24 rounded-md skeleton-shimmer" />
            </div>

            <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="h-5 w-24 rounded-md skeleton-shimmer" />
                <div className="h-2.5 w-32 rounded-md skeleton-shimmer" />
              </div>
              <div className="h-8 w-24 rounded-xl skeleton-shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

import React from 'react';

export function SkeletonCard() {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3">
      <div className="h-5 w-3/5 bg-gray-200 rounded animate-pulse" />
      <div className="h-3.5 w-4/5 bg-gray-200 rounded animate-pulse" />
      <div className="h-3.5 w-2/5 bg-gray-200 rounded animate-pulse" />
    </div>
  );
}

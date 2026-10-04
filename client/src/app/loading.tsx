import React from 'react';

export default function GlobalLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      {/* Header Skeleton */}
      <div className="h-40 bg-slate-200/80 rounded-2xl animate-pulse" />

      {/* Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="h-48 bg-slate-200/70 rounded-2xl animate-pulse" />
        <div className="h-48 bg-slate-200/70 rounded-2xl animate-pulse" />
        <div className="h-48 bg-slate-200/70 rounded-2xl animate-pulse" />
        <div className="h-48 bg-slate-200/70 rounded-2xl animate-pulse" />
      </div>

      {/* Main Skeleton */}
      <div className="h-64 bg-slate-200/60 rounded-2xl animate-pulse" />
    </div>
  );
}


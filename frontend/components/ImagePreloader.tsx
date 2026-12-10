"use client";

import { useEffect, useState } from "react";
import BrandLogo from "@/components/BrandLogo";

interface ImagePreloaderProps {
  images: string[];
  onLoadComplete?: () => void;
  children?: React.ReactNode;
  showLoader?: boolean;
}

export default function ImagePreloader({ 
  images, 
  onLoadComplete, 
  children,
  showLoader = true 
}: ImagePreloaderProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!images || images.length === 0) {
      setIsLoading(false);
      onLoadComplete?.();
      return;
    }

    let loadedCount = 0;
    const totalImages = images.length;
    const imagePromises: Promise<void>[] = [];

    images.forEach((src) => {
      if (!src) return;

      const promise = new Promise<void>((resolve) => {
        const img = new Image();
        
        img.onload = () => {
          loadedCount++;
          setProgress(Math.round((loadedCount / totalImages) * 100));
          resolve();
        };
        
        img.onerror = () => {
          // Still resolve on error to prevent blocking
          loadedCount++;
          setProgress(Math.round((loadedCount / totalImages) * 100));
          resolve();
        };
        
        img.src = src;
      });

      imagePromises.push(promise);
    });

    // Wait for all images or timeout after 5 seconds
    Promise.race([
      Promise.all(imagePromises),
      new Promise((resolve) => setTimeout(resolve, 5000))
    ]).then(() => {
      setIsLoading(false);
      onLoadComplete?.();
    });

  }, [images, onLoadComplete]);

  if (!showLoader || !isLoading) {
    return <>{children}</>;
  }

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ background: "#1A0710" }}
    >
      <div className="text-center">
        {/* Logo */}
        <div className="mb-8">
          <h1 className="mb-2"><BrandLogo size={40} /></h1>
          <p className="text-xs uppercase tracking-wider" style={{ color: "#C59BA8" }}>
            Loading fresh content...
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-64 h-1.5 bg-[#4B1A2F] rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{ 
              width: `${progress}%`,
              background: "linear-gradient(90deg, #B9653F 0%, #D28A66 100%)"
            }}
          />
        </div>
        <p className="mt-3 text-sm font-medium" style={{ color: "#C59BA8" }}>
          {progress}%
        </p>
      </div>
    </div>
  );
}

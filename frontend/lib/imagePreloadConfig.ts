// Central configuration for image preloading across all pages

export const PAGE_IMAGES = {
  home: [
    '/hero-video-poster.jpg', // If you have a poster for video
    '/section/section1.jpg',
    '/section/section2.jpeg',
  ],
  
  products: [
    '/menu/hero.jpg',
    '/section/section1.jpg',
    '/section/section2.jpeg',
  ],
  
  classes: [
    '/classes/hero.jpg',
    '/section/section1.jpg',
    '/section/section2.jpeg',
  ],
  
  instructors: [
    '/instructors/hero.jpg',
    '/instructors/menaka pun.jpeg',
    '/instructors/uttara pun.jpg',
    '/instructors/angela pun.jpg',
    '/instructors/rejina gurung.JPG',
    '/instructors/chadani.jpeg',
    '/section/section1.jpg',
    '/section/section2.jpeg',
  ],
  
  about: [
    '/section/section1.jpg',
    '/section/section2.jpeg',
  ]
};

// Common images used across multiple pages
export const COMMON_IMAGES = [
  '/section/section1.jpg',
  '/section/section2.jpeg',
];

// Get images for a specific page
export function getPageImages(pageName: keyof typeof PAGE_IMAGES): string[] {
  return PAGE_IMAGES[pageName] || [];
}

// Preload images in the browser
export function preloadImages(images: string[]): void {
  if (typeof window === 'undefined') return;
  
  images.forEach(src => {
    if (!src) return;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = src;
    document.head.appendChild(link);
  });
}

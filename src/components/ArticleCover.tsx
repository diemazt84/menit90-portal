'use client';

import { useState } from 'react';

interface ArticleCoverProps {
  src?: string | null;
  alt: string;
  className?: string;
}

export default function ArticleCover({ src, alt, className = '' }: ArticleCoverProps) {
  const [imgSrc, setImgSrc] = useState(
    src || 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Football_in_Bloomington%2C_Indiana%2C_1996.jpg/960px-Football_in_Bloomington%2C_Indiana%2C_1996.jpg'
  );

  // Jika URL masih berasal dari YouTube Shorts (rasio 9:16 di dalam frame 4:3),
  // perbesar skala agar fokus memotong bagian tengah video dan menghilangkan bar hitam/blur
  const isYoutubeThumb = imgSrc.includes('img.youtube.com');

  return (
    <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
      <img
        src={imgSrc}
        alt={alt}
        loading="lazy"
        onError={() => {
          if (imgSrc.includes('maxresdefault.jpg')) {
            setImgSrc(imgSrc.replace('maxresdefault.jpg', 'hqdefault.jpg'));
          } else {
            setImgSrc(
              'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Football_in_Bloomington%2C_Indiana%2C_1996.jpg/960px-Football_in_Bloomington%2C_Indiana%2C_1996.jpg'
            );
          }
        }}
        className={`h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105 ${
          isYoutubeThumb ? 'scale-[1.85]' : ''
        }`}
      />
    </div>
  );
}
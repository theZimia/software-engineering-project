// components/FoodImage.jsx
// Shows a food picture. If the food has no picture (or the file cannot be loaded)
// a friendly placeholder is shown instead of a broken-image icon.

import { useState } from 'react';
import { foodImageUrl } from '../services/api.js';

export default function FoodImage({ image, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  const url = foodImageUrl(image);

  if (!url || failed) {
    return (
      <div className={`food-image-placeholder ${className}`} role="img" aria-label={`${alt} (no photo)`}>
        <span aria-hidden="true">🍽️</span>
      </div>
    );
  }

  return (
    <img
      className={className}
      src={url}
      alt={alt}
      loading="lazy" // the browser loads pictures only when they scroll into view
      onError={() => setFailed(true)}
    />
  );
}

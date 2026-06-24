import { useEffect, useState } from "react";
import styles from "./imageGallery.module.scss";

interface ImageGalleryProps {
  images: string[];
  alt: string;
}

export function ImageGallery({ images, alt }: ImageGalleryProps) {
  const list = images.length > 0 ? images : [""];
  const [active, setActive] = useState(0);
  const [swapping, setSwapping] = useState(false);

  useEffect(() => {
    setActive(0);
  }, [images]);

  const select = (idx: number) => {
    if (idx === active) return;
    setSwapping(true);
    window.setTimeout(() => {
      setActive(idx);
      setSwapping(false);
    }, 140);
  };

  return (
    <div className={styles.gallery}>
      <div className={styles.gallery__stage}>
        <img
          src={list[active]}
          alt={alt}
          className={`${styles.gallery__mainImg} ${
            swapping ? styles["gallery__mainImg--swap"] : ""
          }`}
        />
      </div>
      {list.length > 1 && (
        <div className={styles.gallery__thumbs} role="tablist" aria-label="Image thumbnails">
          {list.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              role="tab"
              aria-selected={idx === active}
              aria-label={`View image ${idx + 1}`}
              className={`${styles.gallery__thumb} ${
                idx === active ? styles["gallery__thumb--active"] : ""
              }`}
              onClick={() => select(idx)}
            >
              <img
                src={src}
                alt=""
                className={styles.gallery__thumbImg}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

import Image from "next/image";
import {
  editorialImages,
  type EditorialImageKey,
} from "@/data/editorial-images";

export function EditorialPhoto({
  image,
  className = "",
  caption,
  priority = false,
  sizes = "(max-width: 720px) 100vw, 50vw",
  position = "50% 50%",
}: {
  image: EditorialImageKey;
  className?: string;
  caption?: string;
  priority?: boolean;
  sizes?: string;
  position?: string;
}) {
  const photo = editorialImages[image];
  return (
    <figure
      className={`editorial-photo ${photo.height > photo.width ? "editorial-photo--portrait" : ""} ${className}`}
    >
      <div className="editorial-photo-frame">
        <Image
          {...photo}
          alt={photo.alt}
          sizes={sizes}
          quality={priority ? 85 : 75}
          preload={priority}
          style={{ objectPosition: position }}
        />
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SafeImage from "@/components/common/SafeImage";

export default function ProductGallery({ images = [], name, extraImage }) {
  const urls = useMemo(() => {
    const list = images.map((i) => i.url);
    if (extraImage && !list.includes(extraImage)) list.unshift(extraImage);
    return list.length ? list : [""];
  }, [images, extraImage]);

  const [active, setActive] = useState(0);
  useEffect(() => {
    setActive(Math.max(extraImage ? urls.indexOf(extraImage) : 0, 0));
  }, [extraImage, urls]);

  const go = (delta) =>
    setActive((i) => (i + delta + urls.length) % urls.length);
  const altFor = (i) =>
    images.find((img) => img.url === urls[i])?.alt || `${name}, view ${i + 1}`;

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden bg-sand">
        <SafeImage
          key={urls[active]}
          src={urls[active]}
          alt={altFor(active)}
          loading="eager"
          className="h-full w-full object-cover"
        />
        {urls.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
      {urls.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {urls.map((url, i) => (
            <li key={url}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === active}
                className={`block aspect-square w-full overflow-hidden border-2 ${i === active ? "border-oak-dark" : "border-transparent hover:border-beige"}`}
              >
                <SafeImage
                  src={url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

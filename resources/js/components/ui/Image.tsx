import * as React from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export interface ImageProps
  extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallback?: React.ReactNode;
  skeletonClassName?: string;
  imgProps?: React.ImgHTMLAttributes<HTMLImageElement>;
}

export function Image({
  src,
  alt,
  className,
  fallback,
  skeletonClassName,
  imgProps,
  loading = "lazy",
  decoding = "async",
  ...props
}: ImageProps) {
  const [loaded, setLoaded] = React.useState(false);
  const [error, setError] = React.useState(false);
  const imageRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    setLoaded(false);
    setError(false);
  }, [src]);

  React.useEffect(() => {
    const image = imageRef.current;

    if (src && !error && image?.complete && image.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src, error]);

  if (!src || error) {
    return (
      fallback ?? (
        <div
          className={cn(
            "flex items-center justify-center rounded-md bg-muted text-muted-foreground",
            className
          )}
        >
          No image
        </div>
      )
    );
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {!loaded && (
        <Skeleton
          className={cn(
            "absolute inset-0 h-full w-full rounded-none",
            skeletonClassName
          )}
        />
      )}

      <img
        ref={imageRef}
        {...props}
        {...imgProps}
        src={src}
        alt={alt}
        loading={loading}
        decoding={decoding}
        onLoad={(e) => {
          setLoaded(true);
          imgProps?.onLoad?.(e);
          props.onLoad?.(e);
        }}
        onError={(e) => {
          setError(true);
          imgProps?.onError?.(e);
          props.onError?.(e);
        }}
        className={cn(
          "h-full w-full transition-opacity duration-300",
          loaded ? "opacity-100" : "opacity-0",
          imgProps?.className
        )}
      />
    </div>
  );
}

export default Image;
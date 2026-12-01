import type { ComponentProps } from "react";
import { cn } from "~/lib/utils";

export interface ImageSource {
  src: string;
  srcSet?: string;
}

type ThemedImageProps = Omit<ComponentProps<"img">, "src" | "srcSet" | "alt" | "loading"> & {
  light: ImageSource;
  dark?: ImageSource;
  alt: string;
  /**
   * The page's largest picture, at the top: loaded at once instead of lazily, since a lazy image waits for layout before
   * its request starts and so delays the Largest Contentful Paint.
   */
  priority?: boolean;
};

/**
 * A picture with a version for each theme (the WebMail screenshots, src/lib/screens.ts): two <img>, the dark one shown by the `dark:`
 * variant, which follows <html data-theme> and, before any script, the system's appearance. Both load lazily, and a lazy image that is
 * not displayed is never fetched, so a visitor downloads only the picture of the theme they see; choosing the other theme fetches its
 * picture then. Without `dark` it is one plain <img>.
 *
 * With `priority` the picture of the system's appearance loads at once through <picture> (the browser picks the <source> before any
 * script runs). A visitor whose chosen theme differs from the system's gets the other picture instead, lazily, as above.
 */
export function ThemedImage({ light, dark, alt, className, priority = false, ...props }: ThemedImageProps) {
  const loading = priority ? "eager" : "lazy";
  if (!dark) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} src={light.src} srcSet={light.srcSet} alt={alt} className={className} loading={loading} />;
  }
  if (priority) {
    return (
      <>
        {/* Hidden while the chosen theme is the other one of the system's: the dark system with data-theme="light", or the reverse. */}
        <picture className="contents [@media(prefers-color-scheme:dark)]:[:root[data-theme=light]_&]:hidden [@media(prefers-color-scheme:light)]:[:root[data-theme=dark]_&]:hidden">
          <source
            media="(prefers-color-scheme: dark)"
            srcSet={dark.srcSet ?? dark.src}
            sizes={props.sizes}
            width={props.width}
            height={props.height}
          />
          <img {...props} src={light.src} srcSet={light.srcSet} alt={alt} className={className} loading="eager" />
        </picture>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          {...props}
          src={light.src}
          srcSet={light.srcSet}
          alt={alt}
          className={cn(className, "hidden! [@media(prefers-color-scheme:dark)]:[:root[data-theme=light]_&]:block!")}
          loading="lazy"
          fetchPriority={undefined}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          {...props}
          src={dark.src}
          srcSet={dark.srcSet}
          alt={alt}
          className={cn(className, "hidden! [@media(prefers-color-scheme:light)]:[:root[data-theme=dark]_&]:block!")}
          loading="lazy"
          fetchPriority={undefined}
        />
      </>
    );
  }
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...props}
        src={light.src}
        srcSet={light.srcSet}
        alt={alt}
        className={cn(className, "dark:hidden")}
        loading="lazy"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...props}
        src={dark.src}
        srcSet={dark.srcSet}
        alt={alt}
        className={cn(className, "hidden dark:block")}
        loading="lazy"
      />
    </>
  );
}

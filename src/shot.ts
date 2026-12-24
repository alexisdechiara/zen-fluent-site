/** Both sizes of a capture written by `npm run images`, for an `<img>`. */
export function shot(src: string, sizes: string) {
  const half = src.replace(/\.webp$/, "-1280.webp");
  return { src, srcSet: `${half} 1280w, ${src} 2560w`, sizes };
}

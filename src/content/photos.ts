/**
 * Photos on /photography/, in the order they print out. Phones show them in this order too.
 * Each needs two files in /public/photography: <name>.webp and <name>-large.webp (used for zooming).
 */
export type Photo = {
  name: string;
  /** Read aloud by screen readers. Not shown on the page. */
  alt: string;
  /** Size of the large file in pixels. */
  width: number;
  height: number;
  /** Place in the collage on wide screens: distance from the left and top, and width. See `collage`. */
  x: number;
  y: number;
  w: number;
  /**
   * For a block of photos side by side: the small file of each, from left to right. They print separately
   * in the opening but open as one. The block needs a joined <name>-large.webp and no <name>.webp.
   */
  parts?: string[];
};

/** Size of the collage that x, y and w are measured in. It scales to fit the window. */
export const collage = { width: 671, height: 626 };

// TODO: replace each alt text with a short description of the photo.
export const photos: Photo[] = [
  { name: "student_studying", alt: "[TODO: describe student_studying]", width: 1487, height: 1983, x: 101, y: 0, w: 118 },
  { name: "friends_walking", alt: "[TODO: describe friends_walking]", width: 2100, height: 2800, x: 279, y: 7, w: 150 },
  { name: "mount_royal", alt: "[TODO: describe mount_royal]", width: 2800, height: 2100, x: 456, y: 27, w: 215 },
  { name: "birks", alt: "[TODO: describe birks]", width: 2100, height: 2800, x: 45, y: 193, w: 162 },
  { name: "annies_window", alt: "[TODO: describe annies_window]", width: 1776, height: 2800, x: 521, y: 207, w: 145 },
  {
    name: "mcgill_seasons",
    alt: "[TODO: describe mcgill_seasons]",
    width: 4200,
    height: 1866,
    x: 228,
    y: 235,
    w: 273,
    parts: ["mcgill_summer", "mcgill_fall", "mcgill_winter"],
  },
  { name: "picnic_tables", alt: "[TODO: describe picnic_tables]", width: 2100, height: 2800, x: 289, y: 384, w: 140 },
  { name: "barnet", alt: "[TODO: describe barnet]", width: 2800, height: 1575, x: 0, y: 436, w: 252 },
  { name: "jeanne_mance", alt: "[TODO: describe jeanne_mance]", width: 2100, height: 2800, x: 467, y: 455, w: 128 },
];

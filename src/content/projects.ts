import type { StaticImageData } from "next/image";
import genomicPca from "../../public/genomic_pca.png";

/**
 * One entry per section on /projects/, in order. Numbers (01, 02, ...) are automatic.
 * The slug is the URL: /projects/<slug>/, so each entry also needs a page at
 * src/app/projects/<slug>/page.tsx.
 */
export type Project = {
  slug: string;
  title: string;
  /** Short description. A placeholder box is shown while this is empty. */
  description: string;
  /**
   * Image from public/, imported at the top of this file so that its frame fits its shape.
   * About 2000px wide is best. A placeholder box is shown without it.
   */
  image?: { src: StaticImageData; alt: string };
};

export const projects: Project[] = [
  {
    slug: "genomic-pca",
    title: "Genomic PCA",
    // TODO: write a short description of this project.
    description: "Principal component analysis on 995 human genomes from the 1000 Genomes Project, run from scratch with NumPy. " +
        "With no labels given to it, PCA recovers two kinds of structure in the data: geographic ancestry and sex.",
    // TODO: replace the alt text with a short description of the plot.
    image: { src: genomicPca, alt: "[TODO: describe the plot]" },
  },
];

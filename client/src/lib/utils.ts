/**
 * Merge Tailwind class names, letting later classes win. Re-exports shadcn's
 * `cn` package (the same one the shadcn components import), so the whole app
 * uses one implementation.
 */
export { cn } from "cn";

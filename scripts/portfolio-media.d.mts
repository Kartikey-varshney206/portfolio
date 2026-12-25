import type { Plugin } from 'vite';
export type PortfolioMedia = {
  achievements: Record<string, string[]>;
  documents: { resume: string[]; cv: string[] };
};
export function collectPortfolioMedia(publicDirectory: string): PortfolioMedia;
export function portfolioMediaPlugin(publicDirectory: string): Plugin;

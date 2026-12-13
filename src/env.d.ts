/// <reference types="astro/client" />

interface Window {
  Tally: {
    src(screen: string): string;
    apply(): void;
    set(name: 'theme' | 'accent', value: string): void;
  };
}

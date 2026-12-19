import type { Attachment } from 'svelte/attachments';

export function trackVisibility(
  onChange: (isVisible: boolean) => void,
  options?: IntersectionObserverInit,
): Attachment<HTMLElement> {
  return (element) => {
    const observer = new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), options);
    observer.observe(element);
    return () => observer.disconnect();
  };
}

const YOUTUBE = /^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:\S*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})(?:[?&/#]\S*)?$/;
const VIMEO = /^https:\/\/(?:www\.)?vimeo\.com\/(\d{6,12})(?:[?&/#]\S*)?$/;

// The address of the embedded player, or null for a link the page can't play. The API accepts the same links.
export function videoPlayerUrl(url: string | null | undefined): string | null {
  const link = url?.trim() ?? '';
  const youtube = YOUTUBE.exec(link)?.[1];
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube}`;
  const vimeo = VIMEO.exec(link)?.[1];
  return vimeo ? `https://player.vimeo.com/video/${vimeo}` : null;
}

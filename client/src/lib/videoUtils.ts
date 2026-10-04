export function getYouTubeEmbedUrl(url?: string): { embedUrl: string; originalUrl: string } {
  const fallbackId = 'jfKfPfyJRdk';
  const defaultEmbed = `https://www.youtube-nocookie.com/embed/${fallbackId}`;
  const defaultOriginal = `https://www.youtube.com/watch?v=${fallbackId}`;

  if (!url || typeof url !== 'string' || !url.trim()) {
    return { embedUrl: defaultEmbed, originalUrl: defaultOriginal };
  }

  const cleanUrl = url.trim();

  // Match YouTube Video ID: watch?v=ID, youtu.be/ID, embed/ID
  const match = cleanUrl.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([^&?#/]+)/);
  if (match && match[1]) {
    const videoId = match[1];
    return {
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
      originalUrl: `https://www.youtube.com/watch?v=${videoId}`
    };
  }

  if (cleanUrl.includes('youtube.com/embed/') || cleanUrl.includes('youtube-nocookie.com/embed/')) {
    const formatted = cleanUrl.replace('youtube.com/embed/', 'youtube-nocookie.com/embed/');
    return { embedUrl: formatted, originalUrl: cleanUrl };
  }

  return { embedUrl: defaultEmbed, originalUrl: cleanUrl };
}


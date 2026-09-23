# DAC Institution - Thumbnail Storage Directory

Place your course thumbnails, lesson posters, and cover images here.

### Supported Image Formats:
- **JPEG (.jpg, .jpeg)**: Recommended for photo-heavy course covers.
- **PNG (.png)**: Ideal for illustrations, transparent badges, and diagrams.
- **WebP (.webp)**: Best performance and small file size.
- **SVG (.svg)**: Vector graphics and logos.

### How to use in your pages & components:
Any image saved in this folder is immediately available at `/thumbnails/`:
- If you save `cybersecurity-thumb.jpg` here -> URL is `/thumbnails/cybersecurity-thumb.jpg`
- In React/Next.js components:
  ```tsx
  <VideoPlayer
    title="SOC Analyst Deep Dive"
    videoUrl="/videos/soc-lab.mp4"
    thumbnailUrl="/thumbnails/cybersecurity-thumb.jpg"
  />
  ```

### Default Fallbacks:
If no custom thumbnail is specified, components can fall back to the institutional branding logo:
- `/branding/dac-logo.png`

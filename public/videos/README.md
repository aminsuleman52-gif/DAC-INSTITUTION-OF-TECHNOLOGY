# DAC Institution - Video Storage Directory

Place your course and lecture video files here.

### Supported File Formats:
- **MP4 (.mp4)**: Recommended for maximum browser compatibility across mobile and desktop.
- **WebM (.webm)**: Modern open web format with high compression efficiency.
- **M4V / MOV (.m4v, .mov)**: Supported in most modern web browsers.

### How to use in your pages & components:
Any file you put into this folder is served directly from the root `/videos/` path:
- If you save `lesson-1.mp4` here -> URL is `/videos/lesson-1.mp4`
- In your React/Next.js code or Course Builder:
  ```tsx
  <VideoPlayer
    title="Introduction to Neural Networks"
    videoUrl="/videos/lesson-1.mp4"
    thumbnailUrl="/thumbnails/lesson-1.jpg"
  />
  ```

### External Video Support:
You can also use YouTube or Vimeo links directly in `VideoPlayer`:
- `https://www.youtube.com/watch?v=dQw4w9WgXcQ`
- `https://youtu.be/dQw4w9WgXcQ`
- `https://vimeo.com/12345678`
The player will automatically embed and play them responsively!

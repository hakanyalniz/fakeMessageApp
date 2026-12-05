// Original demo image (hand-drawn SVG, no external assets) used to seed
// the sample conversation with a photo message.
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">' +
  '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset="0" stop-color="#2b1e4e"/>' +
  '<stop offset=".45" stop-color="#a34a6f"/>' +
  '<stop offset=".75" stop-color="#e88a5d"/>' +
  '<stop offset="1" stop-color="#f6c46a"/>' +
  '</linearGradient></defs>' +
  '<rect width="800" height="600" fill="url(#sky)"/>' +
  '<circle cx="555" cy="335" r="68" fill="#ffd98a"/>' +
  '<path d="M0 430 180 265 345 435Z" fill="#3a2c55"/>' +
  '<path d="M215 455 430 245 645 465Z" fill="#2c2144"/>' +
  '<path d="M505 445 675 305 800 435V600H0V475Z" fill="#221a38"/>' +
  '<rect y="505" width="800" height="95" fill="#1b1530"/>' +
  '</svg>';

export function demoPhoto(): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
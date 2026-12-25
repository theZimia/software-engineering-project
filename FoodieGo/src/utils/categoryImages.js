// Finds the category cover photo inside src/assets/Category_img.
// The database stores a path like "Category_img/Lunch/lunch-card.jpg".
// Only the "-card.jpg" files are bundled, so the build stays small.
const images = import.meta.glob('../assets/Category_img/**/*-card.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function getCategoryImage(path) {
  return images[`../assets/${path}`] || '';
}

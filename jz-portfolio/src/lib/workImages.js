/* Screenshots resolve by file name from src/assets/images/work/, so
   projects.js stays plain data that Node scripts can import too. Shared by
   ProjectShot and the case study. */
const FILES = import.meta.glob('../assets/images/work/*.{webp,png,jpg,jpeg,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
})

const BY_NAME = Object.fromEntries(
  Object.entries(FILES).map(([path, url]) => [path.split('/').pop(), url]),
)

/** @param {string} file A file name in src/assets/images/work/. */
export const workImage = (file) => BY_NAME[file] || null

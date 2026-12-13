import { fetchPublishedLibrary } from '@services/public/content'

/**
 * Thư viện ảnh.
 *
 * Hiện tại: tự import mọi ảnh trong `src/assets/library` (kể cả thư mục con).
 * Sau này: đổi `src` sang URL Cloudinary / S3 / Firebase (xem docs/LIBRARY_IMAGES.md).
 *
 * @typedef {object} LibraryImage
 * @property {string} id
 * @property {string} src
 * @property {string} [alt]
 */

const libraryModules = import.meta.glob(
  '../../assets/library/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  {
    eager: true,
    import: 'default',
  }
)

/**
 * Danh sách ảnh local (tự cập nhật khi thêm/xóa file trong assets/library).
 * Khi dùng CDN, thay bằng mảng URL tuyệt đối.
 *
 * @type {LibraryImage[]}
 */
export const LIBRARY_IMAGES = Object.entries(libraryModules)
  .sort(([pathA], [pathB]) =>
    pathA.localeCompare(pathB, undefined, { numeric: true })
  )
  .map(([path, src], index) => {
    const fileName = path.split('/').pop() ?? `image-${index + 1}`
    const id = fileName.replace(/\.[^.]+$/, '') || String(index + 1)
    return {
      id: `${id}-${index + 1}`,
      src: /** @type {string} */ (src),
      alt: 'Lê Khánh',
    }
  })

/**
 * Ảnh thư viện đã xuất bản trên database.
 * @returns {Promise<LibraryImage[]>}
 */
export async function fetchLibraryImages() {
  try {
    return await fetchPublishedLibrary()
  } catch {
    return []
  }
}

/**
 * Tên hoạt động → slug: chữ thường, không dấu, các từ nối bằng gạch ngang.
 * @param {string} value
 */
export function slugifyTitle(value) {
  const text = String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
  const slug = text.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return slug.slice(0, 128).replace(/-+$/g, '')
}

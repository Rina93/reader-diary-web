export const SERVER_KEY = 'reader-diary-server';
export const statuses = {planned:'В планах', reading:'Читаю', finished:'Прочитано'};
export function normalizeServer(value) {
  const raw = value.trim();
  if (!raw) throw new Error('Введите адрес сервера');
  const url = new URL(/^https?:\/\//i.test(raw) ? raw : `http://${raw}`);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname !== '/') throw new Error('Укажите только адрес сервера и порт');
  return url.origin;
}
export function saveServer(storage, value) {
  const url = normalizeServer(value);
  storage.setItem(SERVER_KEY, url);
  return url;
}
export function filterBooks(books, query='', status='all') {
  const q = query.trim().toLowerCase();
  return books.filter(book => (status === 'all' || book.status === status) && `${book.title} ${book.author}`.toLowerCase().includes(q));
}
export function makeBook(values) {
  const title = values.title.trim(), author = values.author.trim(), rating = Number(values.rating);
  if (!title || !author) throw new Error('Заполните название и автора');
  if (!Object.hasOwn(statuses, values.status) || !Number.isInteger(rating) || rating < 0 || rating > 5) throw new Error('Некорректный статус или оценка');
  return {title, author, status:values.status, rating, review:values.review.trim()};
}
export async function request(server, path, method='GET', data, fetcher=fetch) {
  const response = await fetcher(`${server}${path}`, {method, ...(data === undefined ? {} : {headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})});
  if (response.status === 204) return null;
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || `HTTP ${response.status}`);
  return result;
}

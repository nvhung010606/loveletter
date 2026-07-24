// Prefix a public/ path with Vite's base URL so assets resolve both in local dev
// (base "/") and on GitHub Pages (base "/loveletter/"). BASE_URL always ends in "/".
//   asset('/photos/p01.jpg')  ->  '/photos/p01.jpg'  or  '/loveletter/photos/p01.jpg'
export const asset = (p: string) => import.meta.env.BASE_URL + p.replace(/^\//, '')

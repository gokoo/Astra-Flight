// Shared by the contact section and the local Q&A.
const address = import.meta.env.VITE_PUBLIC_EMAIL?.trim() || '';
export const email = /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(address)
  ? address
  : 'yifei906@gmail.com';

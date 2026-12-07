/** MongoDB ObjectIds; Prisma throws on malformed ids, so check before querying. */
export function isObjectId(value: string) {
  return /^[a-f0-9]{24}$/i.test(value);
}

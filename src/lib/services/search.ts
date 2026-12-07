import { prisma } from "@/lib/db";
import { searchTransactionsByReference } from "./transactions";

export async function searchCustomersAndTransactions(q: string) {
  const query = q.trim();
  if (query.length < 2) return { customers: [], transactions: [] };

  const [customers, transactions] = await Promise.all([
    prisma.user.findMany({
      where: {
        OR: [
          {
            AND: query.split(/\s+/).filter(Boolean).map((term) => ({
              OR: [
                { firstName: { contains: term, mode: "insensitive" as const } },
                { lastName: { contains: term, mode: "insensitive" as const } },
                { otherName: { contains: term, mode: "insensitive" as const } },
              ],
            })),
          },
          { email: { contains: query, mode: "insensitive" } },
          { username: { contains: query, mode: "insensitive" } },
          { phone: { contains: query } },
        ],
      },
      select: { id: true, firstName: true, lastName: true, otherName: true, email: true },
      take: 5,
    }),
    searchTransactionsByReference(query, 3),
  ]);

  return { customers, transactions };
}

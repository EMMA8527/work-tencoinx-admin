import { z } from "zod";

const bankMappingSchema = z.object({
  bankName: z.string().trim().min(1, "Enter the bank name used by the virtual account").max(100),
  channelId: z.string().trim().min(1, "Select a Yellow Card channel"),
  networkId: z.string().trim().min(1, "Select a Yellow Card network"),
});

export const yellowCardRoutingSchema = z.object({
  bankMappings: z.array(bankMappingSchema).refine(
    (mappings) => new Set(mappings.map(({ bankName, channelId }) =>
      `${bankName.toLowerCase()}:${channelId}`,
    )).size === mappings.length,
    "Each bank name can only be mapped once per channel",
  ),
});

export type YellowCardRoutingInput = z.infer<typeof yellowCardRoutingSchema>;

export const yellowCardNetworkSyncSchema = z.object({
  channelId: z.string().trim().min(1, "Select a Yellow Card channel"),
});

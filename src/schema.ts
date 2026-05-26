// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { z } from "zod";

export const GridPolicySchema = z
  .object({
    unit: z.literal(8),
    fourPxAllowed: z.array(z.string()).default([]),
    paletteAllowedTokens: z.array(z.string()).default([]),
    repeatThreshold: z.number().int().positive().default(5),
    scan: z
      .array(z.string())
      .default(["src/**/*.{ts,tsx,js,jsx,html}"]),
  })
  .strict();

export type GridPolicy = z.infer<typeof GridPolicySchema>;

export const DEFAULT_POLICY: GridPolicy = GridPolicySchema.parse({ unit: 8 });

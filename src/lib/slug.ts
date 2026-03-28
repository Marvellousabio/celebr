import { customAlphabet } from "nanoid";

export const createPublicSlug = customAlphabet(
  "0123456789abcdefghijklmnopqrstuvwxyz",
  8,
);

export const createContributorToken = customAlphabet(
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
  24,
);

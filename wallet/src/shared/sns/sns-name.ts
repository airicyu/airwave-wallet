/**
 * Recognizes one finished `.sns` name for send and the address book.
 * Does not resolve the name or talk to the network.
 */
import { parsePublicKeyBase58 } from "../accounts";
import type { AddressCard } from "../protocol";

export function finishedSnsName(raw: string): string | null {
  const name = raw.trim().toLowerCase();
  if (!/^[a-z0-9-]{1,32}\.sns$/.test(name)) return null;
  return name;
}

export function recipientMatchesAddressBook(raw: string, cards: AddressCard[]): boolean {
  const sns = finishedSnsName(raw);
  if (sns) return cards.some((card) => card.sns === sns);
  const address = parsePublicKeyBase58(raw.trim());
  if (!address) return false;
  return cards.some((card) => card.address === address);
}

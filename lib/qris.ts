/**
 * Dynamic QRIS (EMVCo MPM) generator & CRC16-CCITT calculator.
 * Converts a static merchant QRIS payload (tag 01 = "11") into a dynamic QRIS
 * payload (tag 01 = "12") with an embedded transaction amount (tag 54).
 */

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

interface TlvEntry {
  tag: string;
  value: string;
}

function parseEmvTlv(raw: string): TlvEntry[] {
  const entries: TlvEntry[] = [];
  let cursor = 0;

  while (cursor + 4 <= raw.length) {
    const tag = raw.slice(cursor, cursor + 2);
    const lengthStr = raw.slice(cursor + 2, cursor + 4);
    const length = Number.parseInt(lengthStr, 10);

    if (Number.isNaN(length) || length < 0 || cursor + 4 + length > raw.length) {
      throw new Error(`Invalid QRIS TLV structure near index ${cursor}`);
    }

    const value = raw.slice(cursor + 4, cursor + 4 + length);
    entries.push({ tag, value });
    cursor += 4 + length;
  }

  return entries;
}

function serializeEmvTlv(entries: TlvEntry[]): string {
  return entries
    .map(({ tag, value }) => `${tag}${String(value.length).padStart(2, "0")}${value}`)
    .join("");
}

/**
 * Generates a dynamic QRIS string with the exact IDR amount embedded.
 * @param staticQris The merchant's static QRIS string (starts with "000201...")
 * @param amount Positive integer amount in Rupiah (e.g. 20138)
 */
export function generateDynamicQris(staticQris: string, amount: number): string {
  const cleaned = staticQris.trim();
  if (!cleaned.startsWith("000201")) {
    throw new Error("String QRIS tidak valid (harus diawali 000201)");
  }

  const roundedAmount = Math.round(amount);
  if (!Number.isFinite(roundedAmount) || roundedAmount <= 0) {
    throw new Error("Nominal QRIS harus lebih dari 0");
  }

  // Parse all TLV tags except existing CRC (tag 63) and existing amount (tag 54)
  const parsed = parseEmvTlv(cleaned).filter((entry) => entry.tag !== "63" && entry.tag !== "54");

  const updated: TlvEntry[] = [];
  let amountInserted = false;
  const amountValue = String(roundedAmount);

  for (const entry of parsed) {
    // Switch Point of Initiation Method from static ("11") to dynamic ("12")
    if (entry.tag === "01") {
      updated.push({ tag: "01", value: "12" });
      continue;
    }

    updated.push(entry);

    // Insert Tag 54 (Transaction Amount) right after Tag 53 (Transaction Currency "360")
    if (entry.tag === "53") {
      updated.push({ tag: "54", value: amountValue });
      amountInserted = true;
    }
  }

  if (!amountInserted) {
    updated.push({ tag: "54", value: amountValue });
  }

  const payloadWithoutCrc = `${serializeEmvTlv(updated)}6304`;
  const crc = crc16Ccitt(payloadWithoutCrc);
  return `${payloadWithoutCrc}${crc}`;
}

/**
 * Extracts IDR amounts from Indonesian payment notification emails
 * (e.g., "Rp 20.138", "Rp20.138,00", "IDR 20,138").
 */
export function extractAmountsFromEmailText(text: string): number[] {
  if (!text) return [];

  const regex = /(?:Rp\.?|IDR)\s*([0-9]{1,3}(?:[.,][0-9]{3})+|[0-9]+)(?:[.,]([0-9]{2}))?(?!\d)/gi;
  const amounts = new Set<number>();

  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const rawInt = match[1].replace(/[.,]/g, "");
    const value = Number.parseInt(rawInt, 10);
    if (Number.isFinite(value) && value > 0) {
      amounts.add(value);
    }
  }

  return Array.from(amounts);
}

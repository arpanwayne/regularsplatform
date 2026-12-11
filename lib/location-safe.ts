/**
 * What a browser may see of a Location. The WhatsApp and Instagram access
 * tokens are credentials: anyone holding one can send messages as the
 * business. They are saved from Settings but never sent back out — the
 * Settings page already blanks them; every API answer that returns a Location
 * goes through this too (the inbox, which managers use, returned them).
 */
export function redactLocation<T extends { whatsappAccessToken?: string | null; instagramAccessToken?: string | null }>(
  location: T,
): Omit<T, 'whatsappAccessToken' | 'instagramAccessToken'> & {
  whatsappAccessToken: null;
  instagramAccessToken: null;
  hasWhatsappToken: boolean;
  hasInstagramToken: boolean;
} {
  return {
    ...location,
    whatsappAccessToken: null,
    instagramAccessToken: null,
    hasWhatsappToken: !!location.whatsappAccessToken,
    hasInstagramToken: !!location.instagramAccessToken,
  };
}

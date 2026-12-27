import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * QR холбоосын түр зөвшөөрөл (зөвхөн сервер талд).
 * Гарын үсэгтэй тул өөр буудлын дугаар эсвэл хугацаагаар сольж хуурамчаар үйлдэх боломжгүй.
 */
export const TOKEN_HOURS = 24;

function sign(hotelId: string, expires: number): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET тохируулаагүй байна');
  return createHmac('sha256', secret).update(`hotel-qr|${hotelId}|${expires}`).digest('base64url');
}

export function createHotelToken(hotelId: string): string {
  const expires = Math.floor(Date.now() / 1000) + TOKEN_HOURS * 3600;
  return `${expires}.${sign(hotelId, expires)}`;
}

export function isValidHotelToken(hotelId: string, token: string): boolean {
  if (!process.env.AUTH_SECRET) return false;
  const [expiresText, signature] = token.split('.');
  const expires = Number(expiresText);
  if (!signature || !(expires > Date.now() / 1000)) return false;
  const expected = Buffer.from(sign(hotelId, expires));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Authoritative server-side menu catalog (prices in UAH).
// Never trust prices or totals sent from the browser.
const SERVER_CATALOG: Record<string, { name: string; priceUah: number }> = {
  margherita: { name: 'Маргарита', priceUah: 210 },
  pepperoni: { name: 'Пепероні', priceUah: 285 },
  'with-truffle': { name: 'З трюфелем', priceUah: 380 },
  salami: { name: 'Салямі', priceUah: 240 },
  hawaiian: { name: 'Гавайська', priceUah: 280 },
  pancetta: { name: 'Панчета', priceUah: 285 },
  toscana: { name: 'Тоскана', priceUah: 305 },
  'quattro-formaggi': { name: 'Кватро Формаджі', priceUah: 315 },
  'spicy-deluxe': { name: 'Гостра Делюкс', priceUah: 315 },
  'spicy-classic': { name: 'Гостра', priceUah: 310 },
  bavovna: { name: 'Бавовна', priceUah: 290 },
  'meat-pizza': { name: 'М’ясна піца', priceUah: 335 },
  'four-meats-deluxe': { name: '4 м’яса Делюкс', priceUah: 355 },
  caesar: { name: 'Цезар', priceUah: 390 },
  'coca-cola-125': { name: 'Кока-кола 1.25 л', priceUah: 110 },
  'coca-cola-05': { name: 'Кока-кола 0.5 л', priceUah: 60 },
  'coca-cola-033': { name: 'Кока-кола 0.33 л з/б', priceUah: 40 },
  'tea-lime': { name: 'Чай Лайм', priceUah: 50 },
  'tea-peach': { name: 'Чай Персик', priceUah: 50 },
  'tea-berry': { name: 'Чай Лісова ягода', priceUah: 50 },
  'rich-tomato-1l': { name: 'Сік томатний Rich', priceUah: 140 },
  'rich-multi-02': { name: 'Сік мультивітамін Rich', priceUah: 40 },
  'rich-apple-grape-02': { name: 'Сік яблучно-виноградний Rich', priceUah: 40 },
  'bonaqua-1l-sparkling': { name: 'Вода Bonaqua 1 л (сильногазована)', priceUah: 40 },
  'bonaqua-05-sparkling': { name: 'Вода Bonaqua 0.5 л (сильногазована)', priceUah: 30 },
  'bonaqua-05-still': { name: 'Вода Bonaqua 0.5 л (негазована)', priceUah: 30 },
  'garlic-sauce': { name: 'Соус часниковий', priceUah: 25 },
  'bbq-sauce': { name: 'Соус барбекю', priceUah: 25 },
  'cheese-sauce': { name: 'Соус сирний', priceUah: 25 },
  'tartar-sauce': { name: 'Соус тартар', priceUah: 25 },
  'sweet-chili-sauce': { name: 'Соус солодкий чилі', priceUah: 25 },
  'honey-sauce': { name: 'Соус медовий', priceUah: 25 },
};

const VALID_DISTRICTS: Record<string, { name: string; timeMinutes: number }> = {
  pasichna: { name: 'Пасічна', timeMinutes: 29 },
  center: { name: 'Центр / Ратуша', timeMinutes: 39 },
  kaskad: { name: 'Каскад', timeMinutes: 49 },
  bam: { name: 'БАМ', timeMinutes: 49 },
  vovchynets: { name: 'Вовчинець', timeMinutes: 55 },
  opryshivtsi: { name: 'Опришівці', timeMinutes: 59 },
};

type PaymentMethod = 'cash' | 'card' | 'online';
type OnlineProvider = 'monobank' | 'liqpay' | 'oschadbank';
type PaymentStatus =
  | 'confirmed_cod'
  | 'awaiting_merchant_setup'
  | 'created'
  | 'processing'
  | 'success'
  | 'failure'
  | 'expired'
  | 'reversed';

interface StoredOrder {
  orderId: string;
  invoiceId?: string;
  amountUah: number;
  amountMinor: number;
  paymentMethod: PaymentMethod;
  provider?: OnlineProvider;
  status: PaymentStatus;
  districtName: string;
  etaMinutes: number;
  customerName: string;
  customerPhone: string;
  address: string;
  createdAt: string;
  items: { id: string; name: string; quantity: number; unitPriceUah: number }[];
}

// In-memory order registry (replace with database persistence for multi-instance production deploys).
const orders = new Map<string, StoredOrder>();
const invoiceToOrderId = new Map<string, string>();

let cachedMonoPubKeyPem: string | null = null;
let cachedMonoPubKeyAt = 0;

function getMonobankToken(): string {
  return (process.env.MONOBANK_TOKEN || '').trim();
}

function getLiqPayKeys(): { publicKey: string; privateKey: string } | null {
  const publicKey = (process.env.LIQPAY_PUBLIC_KEY || '').trim();
  const privateKey = (process.env.LIQPAY_PRIVATE_KEY || '').trim();
  if (!publicKey || !privateKey) return null;
  return { publicKey, privateKey };
}

function isAllowedOschadUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return host === 'oschadbank.ua' || host.endsWith('.oschadbank.ua');
  } catch {
    return false;
  }
}

function getOschadConfig(): { terminal: string; macKey: string; gatewayUrl: string } | null {
  const terminal = (process.env.OSCHAD_TERMINAL || '').trim();
  const macKey = (process.env.OSCHAD_MAC_KEY || '').trim();
  const gatewayUrl = (process.env.OSCHAD_GATEWAY_URL || '').trim();
  if (!terminal || !macKey || !gatewayUrl || !isAllowedOschadUrl(gatewayUrl)) return null;
  return { terminal, macKey, gatewayUrl };
}

function getSafeBaseUrl(req: Request): string {
  const configured = (process.env.APP_URL || '').trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return `${parsed.protocol}//${parsed.host}`;
      }
    } catch {
      // Ignore malformed APP_URL and fall back to request host
    }
  }
  const protoHeader = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
  const protocol = protoHeader === 'https' ? 'https' : 'http';
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`)
    .split(',')[0]
    .trim();
  return `${protocol}://${host}`;
}

function isAllowedPaymentPageUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'pay.monobank.ua' ||
      host.endsWith('.monobank.ua') ||
      host === 'pay.mbnk.biz' ||
      host.endsWith('.mbnk.biz')
    );
  } catch {
    return false;
  }
}

function safeEqualBase64(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signLiqPay(privateKey: string, dataBase64: string): string {
  return crypto.createHash('sha1').update(`${privateKey}${dataBase64}${privateKey}`).digest('base64');
}

function formatOschadTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}${pad(
    date.getUTCHours()
  )}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}`;
}

// Standard length-prefixed HMAC-SHA256 P_SIGN format used by Oschadbank e-commerce gateway
function signOschadFields(macKeyHexOrUtf8: string, fields: string[]): string {
  const macSource = fields.map((v) => `${v.length}${v}`).join('');
  const key = /^[0-9a-fA-F]{32,}$/.test(macKeyHexOrUtf8) && macKeyHexOrUtf8.length % 2 === 0
    ? Buffer.from(macKeyHexOrUtf8, 'hex')
    : Buffer.from(macKeyHexOrUtf8, 'utf8');
  return crypto.createHmac('sha256', key).update(macSource).digest('hex').toUpperCase();
}

async function fetchMonobankPublicKey(token: string, forceRefresh = false): Promise<string | null> {
  const now = Date.now();
  if (!forceRefresh && cachedMonoPubKeyPem && now - cachedMonoPubKeyAt < 6 * 60 * 60 * 1000) {
    return cachedMonoPubKeyPem;
  }
  const response = await fetch('https://api.monobank.ua/api/merchant/pubkey', {
    method: 'GET',
    headers: { 'X-Token': token },
  });
  if (!response.ok) return null;
  const data = (await response.json()) as { key?: string };
  if (!data?.key || typeof data.key !== 'string') return null;

  const decoded = Buffer.from(data.key, 'base64').toString('utf8');
  cachedMonoPubKeyPem = decoded;
  cachedMonoPubKeyAt = now;
  return decoded;
}

function mapMonobankStatus(raw: string): PaymentStatus {
  switch (raw) {
    case 'success':
      return 'success';
    case 'processing':
      return 'processing';
    case 'failure':
      return 'failure';
    case 'expired':
      return 'expired';
    case 'reversed':
      return 'reversed';
    default:
      return 'created';
  }
}

function mapLiqPayStatus(raw: string): PaymentStatus {
  switch (raw) {
    case 'success':
    case 'sandbox':
      return 'success';
    case 'processing':
    case 'wait_accept':
    case 'wait_lc':
      return 'processing';
    case 'reversed':
      return 'reversed';
    case 'failure':
    case 'error':
      return 'failure';
    default:
      return 'created';
  }
}

interface RawBodyRequest extends Request {
  rawBody?: Buffer;
}

async function bootstrap() {
  const app = express();
  app.set('trust proxy', 1);

  // Capture raw body for cryptographic webhook signature verification
  app.use(
    express.json({
      limit: '128kb',
      verify: (req: RawBodyRequest, _res, buf) => {
        req.rawBody = buf;
      },
    })
  );
  app.use(express.urlencoded({ extended: false, limit: '128kb' }));

  // Public capability check (never exposes secrets)
  app.get('/api/payments/config', (_req: Request, res: Response) => {
    const providers = {
      monobank: getMonobankToken().length > 0,
      liqpay: getLiqPayKeys() !== null,
      oschadbank: getOschadConfig() !== null,
    };
    res.json({
      providers,
      onlineConfigured: providers.monobank || providers.liqpay || providers.oschadbank,
      currency: 'UAH',
    });
  });

  // Create order and, for online payment, prepare real hosted checkout for the selected bank
  app.post('/api/payments/create', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        items?: unknown;
        customerName?: unknown;
        customerPhone?: unknown;
        address?: unknown;
        districtId?: unknown;
        paymentMethod?: unknown;
        provider?: unknown;
      };

      const rawItems = Array.isArray(body?.items) ? body.items : [];
      if (rawItems.length === 0 || rawItems.length > 40) {
        res.status(400).json({ error: 'Кошик порожній або містить забагато позицій.' });
        return;
      }

      const customerName = typeof body?.customerName === 'string' ? body.customerName.trim() : '';
      const customerPhone = typeof body?.customerPhone === 'string' ? body.customerPhone.trim() : '';
      const address = typeof body?.address === 'string' ? body.address.trim() : '';
      const districtId = typeof body?.districtId === 'string' ? body.districtId : 'pasichna';
      const paymentMethod = body?.paymentMethod;
      const requestedProvider = body?.provider;

      if (customerName.length < 2 || customerName.length > 80) {
        res.status(400).json({ error: 'Вкажіть коректне ім’я отримувача.' });
        return;
      }
      const cleanedPhone = customerPhone.replace(/[^\d+]/g, '');
      if (cleanedPhone.length < 9 || cleanedPhone.length > 16) {
        res.status(400).json({ error: 'Введіть коректний номер телефону.' });
        return;
      }
      if (address.length < 4 || address.length > 180) {
        res.status(400).json({ error: 'Вкажіть вулицю та номер будинку в Івано-Франківську.' });
        return;
      }
      if (paymentMethod !== 'cash' && paymentMethod !== 'card' && paymentMethod !== 'online') {
        res.status(400).json({ error: 'Оберіть коректний спосіб оплати.' });
        return;
      }

      const provider: OnlineProvider =
        requestedProvider === 'liqpay' || requestedProvider === 'oschadbank'
          ? requestedProvider
          : 'monobank';

      const district = VALID_DISTRICTS[districtId] ?? VALID_DISTRICTS.pasichna;

      // Recalculate order total exclusively from server catalog
      const verifiedItems: StoredOrder['items'] = [];
      let totalUah = 0;

      for (const entry of rawItems) {
        if (!entry || typeof entry !== 'object') {
          res.status(400).json({ error: 'Некоректний склад замовлення.' });
          return;
        }
        const id = (entry as { id?: unknown }).id;
        const qty = (entry as { quantity?: unknown }).quantity;

        if (typeof id !== 'string' || !Object.hasOwn(SERVER_CATALOG, id)) {
          res.status(400).json({ error: 'Одна з позицій меню не знайдена.' });
          return;
        }
        if (typeof qty !== 'number' || !Number.isInteger(qty) || qty < 1 || qty > 50) {
          res.status(400).json({ error: 'Некоректна кількість товару.' });
          return;
        }

        const catalogItem = SERVER_CATALOG[id];
        totalUah += catalogItem.priceUah * qty;
        verifiedItems.push({
          id,
          name: catalogItem.name,
          quantity: qty,
          unitPriceUah: catalogItem.priceUah,
        });
      }

      const amountMinor = Math.round(totalUah * 100);
      const orderId = `EP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const order: StoredOrder = {
        orderId,
        amountUah: totalUah,
        amountMinor,
        paymentMethod,
        provider: paymentMethod === 'online' ? provider : undefined,
        status: paymentMethod === 'online' ? 'created' : 'confirmed_cod',
        districtName: district.name,
        etaMinutes: district.timeMinutes,
        customerName,
        customerPhone,
        address,
        createdAt: new Date().toISOString(),
        items: verifiedItems,
      };

      // Cash or PayPass terminal upon delivery
      if (paymentMethod !== 'online') {
        orders.set(orderId, order);
        res.json({
          orderId,
          amountUah: totalUah,
          status: order.status,
          paymentMethod,
          districtName: district.name,
          etaMinutes: district.timeMinutes,
        });
        return;
      }

      const baseUrl = getSafeBaseUrl(req);
      const returnUrl = `${baseUrl}/?orderId=${encodeURIComponent(orderId)}&payment=return`;

      // 1) PrivatBank (LiqPay hosted checkout form)
      if (provider === 'liqpay') {
        const keys = getLiqPayKeys();
        if (!keys) {
          order.status = 'awaiting_merchant_setup';
          orders.set(orderId, order);
          res.json({
            orderId,
            provider,
            amountUah: totalUah,
            status: order.status,
            paymentMethod: 'online',
            districtName: district.name,
            etaMinutes: district.timeMinutes,
            providerConfigured: false,
          });
          return;
        }

        const payload = {
          version: 3,
          public_key: keys.publicKey,
          action: 'pay',
          amount: totalUah,
          currency: 'UAH',
          description: `Замовлення Express Pizza ${orderId}`,
          order_id: orderId,
          language: 'uk',
          result_url: returnUrl,
          server_url: `${baseUrl}/api/payments/webhook/liqpay`,
        };
        const dataBase64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64');
        const signature = signLiqPay(keys.privateKey, dataBase64);

        order.status = 'created';
        orders.set(orderId, order);

        res.json({
          orderId,
          provider,
          amountUah: totalUah,
          status: order.status,
          paymentMethod: 'online',
          districtName: district.name,
          etaMinutes: district.timeMinutes,
          providerConfigured: true,
          checkoutForm: {
            actionUrl: 'https://www.liqpay.ua/api/3/checkout',
            fields: {
              data: dataBase64,
              signature,
            },
          },
        });
        return;
      }

      // 2) Oschadbank hosted e-commerce acquiring form
      if (provider === 'oschadbank') {
        const oschad = getOschadConfig();
        if (!oschad) {
          order.status = 'awaiting_merchant_setup';
          orders.set(orderId, order);
          res.json({
            orderId,
            provider,
            amountUah: totalUah,
            status: order.status,
            paymentMethod: 'online',
            districtName: district.name,
            etaMinutes: district.timeMinutes,
            providerConfigured: false,
          });
          return;
        }

        const numericOrder = orderId.replace(/[^A-F0-9]/g, '');
        const amountStr = totalUah.toFixed(2);
        const currency = 'UAH';
        const desc = `Express Pizza ${orderId}`;
        const trType = '1';
        const timestamp = formatOschadTimestamp(new Date());
        const nonce = crypto.randomBytes(16).toString('hex').toUpperCase();
        const backRef = returnUrl;
        const pSign = signOschadFields(oschad.macKey, [
          amountStr,
          currency,
          numericOrder,
          oschad.terminal,
          trType,
          timestamp,
          nonce,
          backRef,
        ]);

        order.status = 'created';
        orders.set(orderId, order);

        res.json({
          orderId,
          provider,
          amountUah: totalUah,
          status: order.status,
          paymentMethod: 'online',
          districtName: district.name,
          etaMinutes: district.timeMinutes,
          providerConfigured: true,
          checkoutForm: {
            actionUrl: oschad.gatewayUrl,
            fields: {
              AMOUNT: amountStr,
              CURRENCY: currency,
              ORDER: numericOrder,
              DESC: desc,
              TERMINAL: oschad.terminal,
              TRTYPE: trType,
              TIMESTAMP: timestamp,
              NONCE: nonce,
              BACKREF: backRef,
              LANG: 'UK',
              P_SIGN: pSign,
            },
          },
        });
        return;
      }

      // 3) Monobank Acquiring hosted checkout URL
      const token = getMonobankToken();
      if (!token) {
        order.status = 'awaiting_merchant_setup';
        orders.set(orderId, order);
        res.json({
          orderId,
          provider: 'monobank',
          amountUah: totalUah,
          status: order.status,
          paymentMethod: 'online',
          districtName: district.name,
          etaMinutes: district.timeMinutes,
          providerConfigured: false,
        });
        return;
      }

      const webHookUrl = `${baseUrl}/api/payments/webhook`;
      const monoResponse = await fetch('https://api.monobank.ua/api/merchant/invoice/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Token': token,
        },
        body: JSON.stringify({
          amount: amountMinor,
          ccy: 980,
          merchantPaymInfo: {
            reference: orderId,
            destination: `Замовлення Express Pizza №${orderId}`,
            comment: `${district.name}: ${verifiedItems.map((i) => `${i.name} ×${i.quantity}`).join(', ')}`.slice(
              0,
              250
            ),
            basketOrder: verifiedItems.map((item) => ({
              name: item.name,
              qty: item.quantity,
              sum: item.unitPriceUah * 100,
              code: item.id,
              unit: 'шт.',
            })),
          },
          redirectUrl: returnUrl,
          webHookUrl,
          validity: 3600,
          paymentType: 'debit',
        }),
      });

      if (!monoResponse.ok) {
        console.error('Monobank invoice creation failed with HTTP', monoResponse.status);
        res.status(502).json({
          error: 'Не вдалося створити платіж у Monobank. Перевірте MONOBANK_TOKEN.',
        });
        return;
      }

      const monoData = (await monoResponse.json()) as { invoiceId?: string; pageUrl?: string };
      if (!monoData?.invoiceId || !monoData?.pageUrl || !isAllowedPaymentPageUrl(monoData.pageUrl)) {
        res.status(502).json({ error: 'Отримано некоректну відповідь від Monobank.' });
        return;
      }

      order.invoiceId = monoData.invoiceId;
      order.status = 'created';
      orders.set(orderId, order);
      invoiceToOrderId.set(monoData.invoiceId, orderId);

      res.json({
        orderId,
        provider: 'monobank',
        invoiceId: monoData.invoiceId,
        pageUrl: monoData.pageUrl,
        amountUah: totalUah,
        status: order.status,
        paymentMethod: 'online',
        districtName: district.name,
        etaMinutes: district.timeMinutes,
        providerConfigured: true,
      });
    } catch (err) {
      console.error('Payment create error:', err);
      res.status(500).json({ error: 'Сталася помилка під час оформлення замовлення.' });
    }
  });

  // Verified Monobank Acquiring webhook callback
  app.post('/api/payments/webhook', async (req: RawBodyRequest, res: Response) => {
    try {
      const token = getMonobankToken();
      if (!token) {
        res.status(503).json({ error: 'Payment provider not configured' });
        return;
      }

      const signatureBase64 = String(req.headers['x-sign'] || '').trim();
      const rawBody = req.rawBody;
      if (!signatureBase64 || !rawBody) {
        res.status(401).json({ error: 'Missing webhook signature' });
        return;
      }

      const signature = Buffer.from(signatureBase64, 'base64');
      let pubKey = await fetchMonobankPublicKey(token);
      if (!pubKey) {
        res.status(502).json({ error: 'Unable to fetch provider key' });
        return;
      }

      let isValid = false;
      try {
        isValid = crypto.verify('sha256', rawBody, pubKey, signature);
      } catch {
        isValid = false;
      }

      if (!isValid) {
        pubKey = await fetchMonobankPublicKey(token, true);
        if (pubKey) {
          try {
            isValid = crypto.verify('sha256', rawBody, pubKey, signature);
          } catch {
            isValid = false;
          }
        }
      }

      if (!isValid) {
        res.status(401).json({ error: 'Invalid webhook signature' });
        return;
      }

      const payload = req.body as {
        invoiceId?: string;
        reference?: string;
        status?: string;
        amount?: number;
      };

      const orderId =
        (payload.reference && orders.has(payload.reference) ? payload.reference : undefined) ||
        (payload.invoiceId ? invoiceToOrderId.get(payload.invoiceId) : undefined);

      if (orderId) {
        const order = orders.get(orderId);
        if (order && typeof payload.status === 'string') {
          const nextStatus = mapMonobankStatus(payload.status);
          if (nextStatus === 'success' && typeof payload.amount === 'number' && payload.amount !== order.amountMinor) {
            console.warn('Monobank webhook amount mismatch for order', orderId);
            res.status(400).json({ error: 'Amount mismatch' });
            return;
          }
          order.status = nextStatus;
        }
      }

      res.json({ ok: true });
    } catch (err) {
      console.error('Monobank webhook error:', err);
      res.status(500).json({ error: 'Webhook error' });
    }
  });

  // Verified PrivatBank (LiqPay) callback
  app.post('/api/payments/webhook/liqpay', (req: Request, res: Response) => {
    try {
      const keys = getLiqPayKeys();
      if (!keys) {
        res.status(503).json({ error: 'LiqPay not configured' });
        return;
      }

      const body = req.body as { data?: unknown; signature?: unknown };
      const dataBase64 = typeof body?.data === 'string' ? body.data.trim() : '';
      const signature = typeof body?.signature === 'string' ? body.signature.trim() : '';
      if (!dataBase64 || !signature) {
        res.status(401).json({ error: 'Missing LiqPay signature' });
        return;
      }

      const expected = signLiqPay(keys.privateKey, dataBase64);
      if (!safeEqualBase64(signature, expected)) {
        res.status(401).json({ error: 'Invalid LiqPay signature' });
        return;
      }

      const decoded = JSON.parse(Buffer.from(dataBase64, 'base64').toString('utf8')) as {
        order_id?: string;
        status?: string;
        amount?: number;
        currency?: string;
      };

      const orderId = typeof decoded.order_id === 'string' ? decoded.order_id : '';
      const order = orders.get(orderId);
      if (order && typeof decoded.status === 'string') {
        const nextStatus = mapLiqPayStatus(decoded.status);
        if (
          nextStatus === 'success' &&
          (decoded.currency !== 'UAH' ||
            typeof decoded.amount !== 'number' ||
            Math.round(decoded.amount * 100) !== order.amountMinor)
        ) {
          res.status(400).json({ error: 'Amount or currency mismatch' });
          return;
        }
        order.status = nextStatus;
      }

      res.json({ ok: true });
    } catch (err) {
      console.error('LiqPay webhook error:', err);
      res.status(500).json({ error: 'Webhook error' });
    }
  });

  // Verified Oschadbank acquiring callback
  app.post('/api/payments/webhook/oschadbank', (req: Request, res: Response) => {
    try {
      const oschad = getOschadConfig();
      if (!oschad) {
        res.status(503).json({ error: 'Oschadbank not configured' });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const str = (key: string) => (typeof body?.[key] === 'string' ? (body[key] as string).trim() : '');
      const amount = str('AMOUNT');
      const currency = str('CURRENCY');
      const numericOrder = str('ORDER');
      const terminal = str('TERMINAL');
      const action = str('ACTION');
      const rc = str('RC');
      const timestamp = str('TIMESTAMP');
      const nonce = str('NONCE');
      const pSign = str('P_SIGN').toUpperCase();

      if (!pSign || !numericOrder || !timestamp || !nonce) {
        res.status(401).json({ error: 'Missing Oschadbank signature' });
        return;
      }

      const expected = signOschadFields(oschad.macKey, [
        amount,
        currency,
        numericOrder,
        terminal,
        action,
        rc,
        timestamp,
        nonce,
      ]);

      if (!safeEqualBase64(pSign, expected)) {
        res.status(401).json({ error: 'Invalid Oschadbank signature' });
        return;
      }

      const matchedOrder = Array.from(orders.values()).find(
        (o) => o.orderId.replace(/[^A-F0-9]/g, '') === numericOrder
      );
      if (matchedOrder) {
        if (action === '0' && rc === '00') {
          if (currency !== 'UAH' || Math.round(Number(amount) * 100) !== matchedOrder.amountMinor) {
            res.status(400).json({ error: 'Amount or currency mismatch' });
            return;
          }
          matchedOrder.status = 'success';
        } else {
          matchedOrder.status = 'failure';
        }
      }

      res.json({ ok: true });
    } catch (err) {
      console.error('Oschadbank webhook error:', err);
      res.status(500).json({ error: 'Webhook error' });
    }
  });

  // Payment status polling endpoint
  app.get('/api/payments/status/:orderId', async (req: Request, res: Response) => {
    const orderId = String(req.params.orderId || '').trim().toUpperCase();
    if (!/^EP-[A-F0-9]{6}$/.test(orderId)) {
      res.status(400).json({ error: 'Некоректний номер замовлення.' });
      return;
    }

    const order = orders.get(orderId);
    if (!order) {
      res.status(404).json({ error: 'Замовлення не знайдено.' });
      return;
    }

    const token = getMonobankToken();
    if (
      token &&
      order.provider === 'monobank' &&
      order.invoiceId &&
      (order.status === 'created' || order.status === 'processing')
    ) {
      try {
        const statusRes = await fetch(
          `https://api.monobank.ua/api/merchant/invoice/status?invoiceId=${encodeURIComponent(order.invoiceId)}`,
          { headers: { 'X-Token': token } }
        );
        if (statusRes.ok) {
          const data = (await statusRes.json()) as { status?: string; amount?: number };
          if (typeof data.status === 'string') {
            const nextStatus = mapMonobankStatus(data.status);
            if (nextStatus !== 'success' || typeof data.amount !== 'number' || data.amount === order.amountMinor) {
              order.status = nextStatus;
            }
          }
        }
      } catch {
        // Keep current cached status if provider poll fails transiently
      }
    }

    res.json({
      orderId: order.orderId,
      provider: order.provider,
      amountUah: order.amountUah,
      paymentMethod: order.paymentMethod,
      status: order.status,
      districtName: order.districtName,
      etaMinutes: order.etaMinutes,
    });
  });

  // Vite dev middleware in development, static dist/ in production
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express Pizza server listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

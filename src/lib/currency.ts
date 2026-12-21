import { headers } from "next/headers";

const COUNTRY_CURRENCY: Record<string, string> = {
  NG:"NGN", GH:"GHS", US:"USD", GB:"GBP", CA:"CAD", AU:"AUD", NZ:"NZD",
  ZA:"ZAR", KE:"KES", UG:"UGX", TZ:"TZS", RW:"RWF", EG:"EGP", MA:"MAD",
  IN:"INR", PK:"PKR", BD:"BDT", LK:"LKR", JP:"JPY", CN:"CNY", HK:"HKD",
  SG:"SGD", MY:"MYR", ID:"IDR", PH:"PHP", TH:"THB", VN:"VND", KR:"KRW",
  AE:"AED", SA:"SAR", QA:"QAR", KW:"KWD", BH:"BHD", OM:"OMR", TR:"TRY",
  IL:"ILS", CH:"CHF", NO:"NOK", SE:"SEK", DK:"DKK", PL:"PLN", CZ:"CZK",
  HU:"HUF", RO:"RON", BG:"BGN", IS:"ISK", BR:"BRL", MX:"MXN", AR:"ARS",
  CL:"CLP", CO:"COP", PE:"PEN", NGN:"NGN", JM:"JMD", TT:"TTD", MU:"MUR",
  BW:"BWP", NA:"NAD", ZM:"ZMW", MW:"MWK", ET:"ETB", SN:"XOF", CI:"XOF",
  CM:"XAF", GA:"XAF", NE:"XOF", ML:"XOF", BF:"XOF", TG:"XOF", BJ:"XOF",
  FR:"EUR", DE:"EUR", ES:"EUR", IT:"EUR", NL:"EUR", BE:"EUR", PT:"EUR",
  IE:"EUR", AT:"EUR", FI:"EUR", GR:"EUR", LU:"EUR", SK:"EUR", SI:"EUR",
  EE:"EUR", LV:"EUR", LT:"EUR", CY:"EUR", MT:"EUR", HR:"EUR"
};

export type LocalizedPrice = { amount: number; currency: string; formatted: string; rateDate?: string; isConverted: boolean };

export async function getVisitorCurrency() {
  const h = await headers();
  const country = (h.get("x-vercel-ip-country") || h.get("cf-ipcountry") || "").toUpperCase();
  if (!country) return { country: "", currency: "NGN" };
  let currency = COUNTRY_CURRENCY[country];
  if (!currency && /^[A-Z]{2}$/.test(country)) {
    try {
      const response = await fetch("https://restcountries.com/v3.1/alpha/" + country + "?fields=currencies", {
        next: { revalidate: 86400 },
        headers: { accept: "application/json" }
      });
      if (response.ok) {
        const data = await response.json() as Array<{ currencies?: Record<string, { name?: string }> }>;
        const detected = Object.keys(data[0]?.currencies || {})[0];
        if (detected && /^[A-Z]{3}$/.test(detected)) currency = detected;
      }
    } catch {
      // Keep a safe fallback if country metadata is temporarily unavailable.
    }
  }
  return { country, currency: currency || "USD" };
}

export async function formatStorePrice(amountKobo: number, currency: string): Promise<LocalizedPrice> {
  const amountNgn = amountKobo / 100;
  if (currency === "NGN") {
    return { amount: amountNgn, currency, formatted: new Intl.NumberFormat("en-NG", { style: "currency", currency }).format(amountNgn), isConverted: false };
  }

  try {
    const response = await fetch(`https://api.frankfurter.dev/v2/rate/NGN/${encodeURIComponent(currency)}`, {
      next: { revalidate: 21600 },
      headers: { accept: "application/json" }
    });
    if (!response.ok) throw new Error("Exchange rate unavailable");
    const data = await response.json() as { rate?: number; date?: string; base?: string; quote?: string };
    if (!data.rate || !Number.isFinite(data.rate) || data.base !== "NGN" || data.quote !== currency) throw new Error("Invalid exchange rate");
    const converted = amountNgn * data.rate;
    return {
      amount: converted,
      currency,
      formatted: new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 }).format(converted),
      rateDate: data.date,
      isConverted: true
    };
  } catch {
    return { amount: amountNgn, currency: "NGN", formatted: new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(amountNgn), isConverted: false };
  }
}

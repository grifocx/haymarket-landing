const REQUIRED_FIELDS = ['id', 'name', 'price', 'included'] as const;

export interface ServicePackage {
  id: number;
  name: string;
  price: number;
  /** e.g. "from", "plus parts"; empty string = exact price */
  price_note: string;
  included: string;
  /** optional; empty string = use page-level turnaround statement */
  turnaround: string;
}

export interface ServicePricesFile {
  /** real content date for the "Prices updated" stamp and the /services sitemap lastmod */
  prices_updated: string;
  packages: ServicePackage[];
}

/** YYYY-MM-DD with a real calendar date */
function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

export function parseServicePrices(raw: string, file: string): ServicePricesFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`${file}: not valid JSON — ${(err as Error).message}`);
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error(`${file}: top level must be an object with "prices_updated" and "packages"`);
  }
  const obj = parsed as Record<string, unknown>;
  if (typeof obj.prices_updated !== 'string' || obj.prices_updated.trim() === '') {
    throw new Error(`${file}: missing required field "prices_updated" (a YYYY-MM-DD date)`);
  }
  if (!isValidDate(obj.prices_updated)) {
    throw new Error(`${file}: "prices_updated" must be a real date in YYYY-MM-DD form, got "${obj.prices_updated}"`);
  }
  return { prices_updated: obj.prices_updated, packages: parseServicePackages(obj.packages, file) };
}

export function parseServicePackages(raw: unknown, file: string): ServicePackage[] {
  const parsed = raw;
  if (!Array.isArray(parsed)) {
    throw new Error(`${file}: "packages" must be an array of service packages`);
  }
  if (parsed.length === 0) {
    throw new Error(`${file}: "packages" array is empty`);
  }
  const seenIds = new Set<number>();
  const seenNames = new Set<string>();
  return parsed.map((entry, i) => {
    const label = `${file}[${i}]`;
    if (typeof entry !== 'object' || entry === null) {
      throw new Error(`${label}: must be an object`);
    }
    const obj = entry as Record<string, unknown>;

    for (const field of REQUIRED_FIELDS) {
      if (!(field in obj) || obj[field] === undefined || obj[field] === null) {
        throw new Error(`${label}: missing required field "${field}"`);
      }
    }
    const id = obj.id;
    if (typeof id !== 'number' || Number.isNaN(id)) {
      throw new Error(`${label}: "id" must be a number`);
    }
    if (seenIds.has(id)) {
      throw new Error(`${label}: duplicate id ${id}`);
    }
    seenIds.add(id);

    const name = obj.name;
    if (typeof name !== 'string' || name.trim() === '') {
      throw new Error(`${label}: "name" must be a non-empty string`);
    }
    if (seenNames.has(name)) {
      throw new Error(`${label}: duplicate name "${name}"`);
    }
    seenNames.add(name);

    const price = obj.price;
    if (typeof price !== 'number' || Number.isNaN(price) || price <= 0) {
      throw new Error(`${label}: "price" must be a number > 0`);
    }

    const price_note = obj.price_note === undefined ? '' : obj.price_note;
    if (typeof price_note !== 'string') {
      throw new Error(`${label}: "price_note" must be a string if present`);
    }

    const included = obj.included;
    if (typeof included !== 'string' || included.trim() === '') {
      throw new Error(`${label}: "included" must be a non-empty string`);
    }

    const turnaround = obj.turnaround === undefined ? '' : obj.turnaround;
    if (typeof turnaround !== 'string') {
      throw new Error(`${label}: "turnaround" must be a string if present`);
    }

    return { id, name, price, price_note, included, turnaround };
  });
}

const trackerParameter = /^(utm_(source|medium|campaign|id|term|content|source_platform|creative_format|marketing_tactic)|fbclid|gclid|dclid|msclkid|mc_cid|mc_eid|igshid|ttclid|twclid|gbraid|wbraid|_hsenc|_hsmi|mkt_tok)$/i;
const signedParameter = /^(sig|signature|token|access_token|auth|auth_token|hmac|x-amz-.+|x-goog-.+)$/i;

export function webURL(value) {
  try {
    const url = new URL(value);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) return url;
  } catch {
    // Safari may be showing a new tab, local page, or restricted URL.
  }
  return null;
}

export function cleanLink(value) {
  const url = webURL(value);
  if (!url) return null;

  const query = url.search.slice(1).split("&");
  const keyOf = (part) => {
    try {
      return decodeURIComponent(part.split("=", 1)[0]);
    } catch {
      return "";
    }
  };
  if (query.some((part) => signedParameter.test(keyOf(part)))) return url.href;

  const kept = query.filter((part) => !trackerParameter.test(keyOf(part)));
  if (kept.length !== query.length) url.search = kept.join("&");
  return url.href;
}

const engines = {
  google: ["https://www.google.com/search", "q"],
  duckduckgo: ["https://duckduckgo.com/", "q"],
  bing: ["https://www.bing.com/search", "q"],
  wikipedia: ["https://en.wikipedia.org/w/index.php", "search"],
  youtube: ["https://www.youtube.com/results", "search_query"],
};

export function searchLink(engine, query) {
  if (!Object.hasOwn(engines, engine) || !query.trim()) return null;
  const [base, parameter] = engines[engine];
  const url = new URL(base);
  url.searchParams.set(parameter, query.trim());
  return url.href;
}

function appleMapsQuery(value) {
  const url = webURL(value);
  if (!url) return /^\w[\w+.-]*:\/\//.test(value.trim()) ? "" : value.trim();

  const isGoogleMaps = /^(www\.|maps\.)?google\.(com|co\.uk|de|fr|ca|com\.au|co\.jp)$/.test(url.hostname)
    && (url.hostname.startsWith("maps.") || /^\/maps(?:\/|$)/.test(url.pathname));
  if (!isGoogleMaps) return "";

  if (/^\/maps\/dir(?:\/|$)/.test(url.pathname)) {
    return url.searchParams.get("destination")?.trim() || "";
  }
  const query = url.searchParams.get("query") || url.searchParams.get("q");
  if (query?.trim()) return query.trim();
  const place = url.pathname.match(/\/maps\/(?:place|search)\/([^/]+)/)?.[1];
  if (place && !place.startsWith("@") && !place.startsWith("data=")) {
    try {
      return decodeURIComponent(place.replaceAll("+", " "));
    } catch {
      return "";
    }
  }
  return url.pathname.match(/\/@(-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?)/)?.[1] ?? "";
}

export function mapsLink(value) {
  const query = appleMapsQuery(value);
  if (!query) return null;
  const url = new URL("https://maps.apple.com/");
  if (/^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/.test(query)) {
    const [latitude, longitude] = query.split(",").map(Number);
    if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
    url.searchParams.set("ll", query.replaceAll(/\s/g, ""));
    url.searchParams.set("q", "Dropped Pin");
  } else {
    url.searchParams.set("q", query);
  }
  return url.href;
}

export function googleMapsPage(value) {
  return Boolean(webURL(value) && appleMapsQuery(value));
}

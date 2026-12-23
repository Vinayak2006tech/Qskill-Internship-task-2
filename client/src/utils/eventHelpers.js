const EVENT_COVER_IMAGES = [
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCAV6JKA7ddUyZmLNKNr9O8Chay2bP_CSErQrJQ_nwf3GGtBNxkS1KE_YQNR2lUHeSkas1shMU2zG3p4pZKJfRbatJcUzCmRvdPXyDVtdahwZVDvF6ccIfOHyZnshtrCYS8EAKGcssZstbTIkrRShabLM39MRpUjSfBWWvjf02hE5WIHDqY2lQOJ8K4w78wtp0Vxv-0hoCOhtbVa9Mm6cFJCCvHCVplAhQ4o2Zrag',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDC2h0XaLxorW1C0Okaeny6imsqTN2QJ_YqKMA8ANd8rTWCpbNCd9aDKE0q2rZKYO7NUTFCcOfkyC2cKJgLKBvY-OnXDAQzmh2EWd7vgRE4vB53DHpl3oNhEKVdYtaTVNNCeXlQey2dym5dJ-JZED5Y41dD36BeDM-r5hj0HP7YNV8w4UGIG0YFjfBuQf-4huRta6sTWxTNfnofsxkferOmdF0cvh5_302H9j9N3Q',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDyb4NAc9YaMCxYOjMuhzijSG4yHewryEesmXy8nRYBzso9GBDuIhxQFQg5neKGTG2ZxTa9nc8WPi2T9UvEL3WhDVaAfsfcg6KIpywrAHiry2-q0ww9s2wZIvHf9EwIKtFQNHmzv3moyoqlWcE_pRuAfVdBpbK9dxe699roMPac4kQBWqqPx9f3AJfAGlruDlfnyF7Og_EKmgfQ4dDJoyO5wZZ-YNZ-EM5bzLFFYw',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuB0-dkooQAFyGQ2AXSt1InNHYp05Edo2aVbTEgK0aHuTncdPvOk_k_AHNwTDDvpwwejPAQ0V50-QeW8LSKxvaRtypOdS0z9A-S54Y9zqA0g1Fx6MlX4mgdrNf9wp_-H11g-l1NMvsa_Cj3cUCb1zU4QDFF6DXsnkl6Bo14v82jXOrfKCXwgLxI9ehkvQNfwHwlVyTuEJOugo5drgXxLmffyWYgWvln0tZ_8jfxdSg',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuC1FwseqjA4eawAclotS23yfrzNjyE-6DcJtLz8rwZ1tX2Q7jAZDTIfjx4yuvb8vwIA70OBNSbV5Fjudih9nWNZbkYlJRXZAOqnco75t4jS_h8sbmLQ6gOnn-K2Ss5JRePlPkmtcxNlDRKj8l0Qb-G0yU9Ny4v37qeEgn0o37kehDcrKdxu_DVzjT9hO3H3mHvwt9_oluDR9rlzVFsNsmsXWk2SfZzBVZryousfZg',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDTLLjafUlF7KoWmAdVcpbm3RdLsed5wIqBNxQsvv3w3EXs2w0B2DQ8EjMrXJkKgzpQhVYTaPGP4P4tGQMsVLfIgXSuBbbEhZZVwEBEgmTF1RHn4C2n7IMRT6GIdMCOHQrPtet3RduvoFADmiSkKGGjcY0wFHW-kTOIhFZiB-BEB8dXSpdYNPmYJzC5LNmfQ001Ln2bVhzDUDjW18hY5SfkJqo_AHCfz-fX10jWhA',
];

export const HERO_SPHERE_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuB9qZuNk_basUEe-sfPtHfks_ed7UAmhIcUuo2jVx9JEhiyGIl_TGwFsjaxgMA4Cl9F-ydKYmgjT8lBqQGVSfZa-gU2rueX0i3dhH70O6I-f_cG3M2n1rHVmBHAET52daq42sg9PgFfYexg1F4ol_iCachePA2dsO04Y_LXYrnJsYFrT-GxsE-3hf8nYVeDHOwqAhlG3tg1BK-ZAiAksOwXiQSssWp02bJxhKXZvA';

export const DETAILS_HERO_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAc0n2RXKFQVFsoh9CGGxFZyD1xX1iBpNaFx-iBOGP1WtEx7OGbNA0OG-PMOk_SrkhYliuTB7GCPoknl3s_-Yndhi4cOfYqAUEeYmBuyNzW0n_h92nNYyHRTnUdIZMmqDuiTE7TdyNI6c0bm9cj8HjGCZhL1Z5z9QWzLydM-Ms_M812xQ2k1t4XDKb9172iCRfpVFtILhFhOvA0Kerq_QBuZYd0WEfAul6lsKFi1w';

export function getEventCoverImage(eventId = '') {
  let hash = 0;
  for (let i = 0; i < eventId.length; i += 1) {
    hash = (hash * 31 + eventId.charCodeAt(i)) >>> 0;
  }
  return EVENT_COVER_IMAGES[hash % EVENT_COVER_IMAGES.length];
}

export function formatEventDate(dateStr, options = {}) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'TBD';
  return d.toLocaleDateString('en-US', {
    month: options.short ? 'short' : 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatEventTime(timeStr = '') {
  if (!timeStr) return '';
  const match24 = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match24) return timeStr;
  const h24 = parseInt(match24[1], 10);
  const mins = match24[2];
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${mins} ${period}`;
}

export function toDateInputValue(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
}

export function isEventUpcoming(dateValue, timeStr) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return false;
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth();
  const day = d.getUTCDate();
  let hours = 23;
  let minutes = 59;
  if (typeof timeStr === 'string' && timeStr.trim()) {
    const match24 = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (match24) {
      hours = Math.min(23, parseInt(match24[1], 10));
      minutes = Math.min(59, parseInt(match24[2], 10));
    }
  }
  const eventDateTime = new Date(year, month, day, hours, minutes, 59, 999);
  return eventDateTime.getTime() > Date.now();
}

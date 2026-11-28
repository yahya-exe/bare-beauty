// Site settings — the only file that needs editing for contact details or the price sheet.
export const CONFIG = Object.freeze({
  brandName: 'Bare Beauty',

  // WhatsApp number in international format, digits only (Egypt = 20, drop the leading 0):
  // e.g. 01012345678 -> '201012345678'. When set, orders open WhatsApp with the message
  // already typed. When empty, the order is copied to the clipboard and the business
  // link below is opened instead (that link type cannot carry a pre-typed message).
  whatsappNumber: '201043818101',
  whatsappLink: 'https://api.whatsapp.com/message/SA3EHVKOYIDTO1?autoload=1&app_absent=0',

  social: {
    tiktok: 'https://www.tiktok.com/@shopbarebeauty',
    tiktokHandle: '@shopbarebeauty',
    instagram: '', // add when the new handle is ready, e.g. 'https://www.instagram.com/handle'
    instagramHandle: '',
  },

  city: { en: 'Cairo, Egypt', ar: 'القاهرة، مصر' },

  // Where prices come from. Leave sheetCsvUrl empty to use data/prices.csv in the site.
  // To let the shop edit prices live: put the prices in a Google Sheet, then
  // File > Share > Publish to web > CSV, and paste that link here.
  priceSource: {
    sheetCsvUrl: '',
    localCsv: 'data/prices.csv',
  },

  // Upper bound for any one item in the order list (stops silly or tampered quantities)
  maxQtyPerItem: 20,
});

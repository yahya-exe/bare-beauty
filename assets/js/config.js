// Site settings — the only file that needs editing for contact details or the product sheet.
export const CONFIG = Object.freeze({
  brandName: 'Bare Beauty',

  // WhatsApp number in international format, digits only (Egypt = 20, drop the leading 0).
  // Orders open WhatsApp with the whole message already typed.
  whatsappNumber: '201043818101',
  whatsappLink: 'https://api.whatsapp.com/message/SA3EHVKOYIDTO1?autoload=1&app_absent=0', // fallback if the number is removed

  social: {
    tiktok: 'https://www.tiktok.com/@shopbarebeauty',
    tiktokHandle: '@shopbarebeauty',
    instagram: '', // add when the new handle is ready, e.g. 'https://www.instagram.com/handle'
    instagramHandle: '',
  },

  city: { en: 'Cairo, Egypt', ar: 'القاهرة، مصر' },

  // The product sheet. Products, prices, stock and photos all come from here.
  priceSource: {
    // Google Sheet > File > Share > Publish to web > (Products tab) > CSV. Empty = use localCsv.
    sheetCsvUrl: '',
    // Bundled copy used when the sheet isn't set or can't be reached.
    localCsv: 'data/products.csv',
  },
  // Link the family uses to edit the sheet (shown on admin.html only).
  sheetEditUrl: '',
  // Shared Google Drive folder for new product photos (shown on admin.html only).
  photosFolderUrl: '',

  // Show "Only N left" when stock is at or below this number.
  lowStockAt: 2,

  // Upper bound for any one item in the order list, even when stock is higher.
  maxQtyPerItem: 20,
});

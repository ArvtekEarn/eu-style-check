// Launch settings. Fill these in when the Lemon Squeezy product exists (LAUNCH.md, step B).
// While storeId/productId/checkoutUrl are null the page runs free-only and shows "Pro: coming soon".
export default {
  freeCommentLimit: 15,          // Word comments per .docx in the free version
  price: '€29 one-off',          // shown on the page; the real price is the one set in Lemon Squeezy
  lemonSqueezy: {
    storeId: null,               // number, Lemon Squeezy → Settings → Stores (e.g. 123456)
    productId: null,             // number, Products → EU Style Check Pro → the ID in the URL
    checkoutUrl: null,           // 'https://<store>.lemonsqueezy.com/buy/<variant-uuid>' (Share button of the product)
  },
};

// Conservative allowlist: only product/ingredient pairs checked against the
// manufacturer's published ingredient or key-ingredient information.
export const VERIFIED_PRODUCT_INGREDIENT_EVIDENCE = Object.freeze({
  'PROD-CRW-101': {
    inciNames: ['Salicylic Acid'],
    sourceUrl: 'https://www.paulaschoice.com/skin-perfecting-2pct-bha-liquid-exfoliant/201-2010.html'
  },
  'PROD-CRW-113': {
    inciNames: ['Sodium Hyaluronate', 'Sodium Hyaluronate Crosspolymer', 'Panthenol'],
    sourceUrl: 'https://theordinary.com/en-ca/hyaluronic-acid-2-b5-serum-original-formulation-100425.html'
  },
  'PROD-CRW-076': {
    inciNames: ['Ceramide NP', 'Ceramide AP', 'Ceramide EOP', 'Hydrolyzed Hyaluronic Acid', 'Niacinamide'],
    sourceUrl: 'https://www.cerave.com/skincare/cleansers/foaming-facial-cleanser/'
  },
  'PROD-CRW-114': {
    inciNames: ['Retinol'],
    sourceUrl: 'https://theordinary.com/en-sg/retinol-05-in-squalane-serum-100440.html'
  },
  'PROD-CRW-121': {
    inciNames: ['L-Ascorbic Acid'],
    sourceUrl: 'https://www.skinceuticals.com/vitamin-c-antioxidant-serums'
  },
  'PROD-CRW-110': {
    inciNames: ['Centella Asiatica Extract'],
    sourceUrl: 'https://www.skin1004.com/products/skin1004-madagascar-centella-ampoule'
  },
  'PROD-CRW-126': {
    inciNames: ['Zinc Oxide', 'Titanium Dioxide', 'Centella Asiatica Extract', 'Niacinamide', 'Sodium Hyaluronate', 'Madecassoside'],
    sourceUrl: 'https://www.skin1004.com/products/skin1004-madagascar-centella-air-fit-suncream-plus',
    imagePath: '/products/PROD-CRW-126-detail.jpg'
  },
  'PROD-CRW-116': {
    inciNames: ['Panthenol', 'Centella Asiatica Leaf Extract', 'Madecassoside'],
    sourceUrl: 'https://www.laroche-posay.us/our-products/body/body-lotion/cicaplast-balm-b5-for-dry-skin-irritations-3606000437449.html'
  }
});

/* ------------------------------------------------------------------
   SHOP DETAILS AND PRODUCTS ARE ALL IN THIS FILE.
   (The five big clothes at the top of the home page are set in index.html.)
   Leave a value as "" and the site says it is still to come.
------------------------------------------------------------------- */
window.STORE = {
  name: "Vastra",
  whatsapp: "",          // country code + number, digits only, e.g. "9198XXXXXXXX"
  phone: "",
  address: "",
  mapLink: "",           // Google Maps share link
  hours: "",             // e.g. "Monday to Saturday, 10 am to 9 pm"
  sampleNotice: true     // set to false once the real pieces and photos are in
};

window.CATEGORIES = {
  jeans:   { paper: "marigold", name: "Jeans",       line: "Slim, straight and tapered, from raw-looking indigo to washed black." },
  shirts:  { paper: "tomato", name: "Shirts",      line: "Collarless linen for the heat, stripes for everything else." },
  polos:   { paper: "sky", name: "Polos",       line: "Clean collars and no loud logos." },
  linen:   { paper: "leaf", name: "Linen pants", line: "Drawstrings, pleats and plenty of air." },
  formals: { paper: "pink", name: "Formals",     line: "Jackets, a suit, trousers and the shirt that goes under them." }
};

/* The colour filter. Each piece uses one of these names in "shade". */
window.SHADES = {
  White: "#ffffff", Grey: "#a9adb3", Black: "#1d1c22", Blue: "#6f97cf",
  Navy: "#24375f", Green: "#1f5145", Tan: "#c1a383", Red: "#a5604f"
};

(function () {
  var W = ["30", "32", "34", "36", "38"], L = ["S", "M", "L", "XL", "XXL"], J = ["38", "40", "42", "44"];
  /* id, category, paper (background colour: marigold, tomato, sky, leaf, pink),
     pose (how the cut-out sits: flat, foot = runs off the bottom, top = hangs from the top), name, colour, shade, fabric, fit, sizes, note, goes well with.
     Photos are see-through cut-outs in img/: <id>.webp (1400 tall) and <id>-s.webp (640 tall).
     Add  price: "₹1,999"  to any piece to show a price on it. */
  window.PIECES = [
    { id: "j-mid", cat: "jeans", paper: "marigold", pose: "flat", name: "Slim Tapered Jean", colour: "Mid blue", shade: "Blue", fabric: "Stretch denim", fit: "Slim", sizes: W, note: "The classic weekend blue, faded at the thigh and turned up at the hem.", with: ["s-white", "p-black", "s-grey"] },
    { id: "s-navy", cat: "shirts", paper: "tomato", pose: "flat", name: "Collarless Linen Shirt", colour: "Navy", shade: "Navy", fabric: "Linen", fit: "Relaxed", sizes: L, note: "A hidden placket keeps the front clean. Side vents let it hang loose.", with: ["l-ivory", "l-sand", "j-straight"] },
    { id: "p-camel", cat: "polos", paper: "sky", pose: "foot", name: "Ribbed Open Polo", colour: "Camel", shade: "Tan", fabric: "Ribbed cotton knit", fit: "Relaxed", sizes: L, note: "No buttons, just an open collar and a texture you want to touch.", with: ["j-black", "l-ivory", "f-teal"] },
    { id: "l-sand", cat: "linen", paper: "leaf", pose: "flat", name: "Tailored Drawstring Pant", colour: "Sand", shade: "Tan", fabric: "Linen blend", fit: "Straight", sizes: W, note: "Cut like a trouser and tied like a pyjama. Smart enough for the office.", with: ["s-white", "s-blue", "f-navy"] },
    { id: "f-navy", cat: "formals", paper: "pink", pose: "foot", name: "Royal Navy Jacket", colour: "Navy", shade: "Navy", fabric: "Wool blend", fit: "Tailored", sizes: J, note: "A bright navy with a faint check you only see up close.", with: ["f-white", "j-black", "l-sand"] },
    { id: "s-blue", cat: "shirts", paper: "marigold", pose: "flat", name: "Band Collar Linen Shirt", colour: "Pale blue", shade: "Blue", fabric: "Linen", fit: "Relaxed", sizes: L, note: "Knotted buttons all the way down and a small standing collar.", with: ["l-sand", "l-ivory", "j-indigo"] },
    { id: "f-check", cat: "formals", paper: "tomato", pose: "foot", name: "Windowpane Jacket", colour: "Aubergine check", shade: "Navy", fabric: "Wool blend", fit: "Tailored", sizes: J, note: "One button and a wide blue check over deep aubergine. Keep the rest plain.", with: ["f-white", "j-indigo", "j-black"] },
    { id: "j-indigo", cat: "jeans", paper: "sky", pose: "flat", name: "Everyday Tapered Jean", colour: "Deep indigo", shade: "Navy", fabric: "Stretch denim", fit: "Tapered", sizes: W, note: "The pair to start with. Room at the thigh, neat at the ankle, and dark enough for dinner.", with: ["p-white", "s-stripe", "f-check"] },
    { id: "p-white", cat: "polos", paper: "leaf", pose: "foot", name: "Classic Polo", colour: "White", shade: "White", fabric: "Cotton piqué", fit: "Regular", sizes: L, note: "The easy answer when a shirt is too much and a T-shirt is not enough.", with: ["j-indigo", "l-tan", "j-dark"] },
    { id: "p-black", cat: "polos", paper: "pink", pose: "foot", name: "Classic Polo", colour: "Black", shade: "Black", fabric: "Cotton piqué", fit: "Regular", sizes: L, note: "White buttons on black. Wear it with chinos on Friday and jeans on Saturday.", with: ["l-tan", "j-mid", "j-dark"] },
    { id: "f-teal", cat: "formals", paper: "marigold", pose: "top", name: "Deep Teal Trouser", colour: "Teal", shade: "Green", fabric: "Wool blend", fit: "Slim", sizes: W, note: "Hemmed to sit just above a brown shoe.", with: ["f-white", "s-oxford", "p-camel"] },
    { id: "j-straight", cat: "jeans", paper: "tomato", pose: "flat", name: "Straight Leg Jean", colour: "Washed blue", shade: "Blue", fabric: "Cotton denim", fit: "Straight", sizes: W, note: "The same width from knee to hem, with a slightly faded front.", with: ["p-grey", "s-navy"] },
    { id: "l-tan", cat: "linen", paper: "sky", pose: "top", name: "Pleated Linen Pant", colour: "Tan", shade: "Tan", fabric: "Linen blend", fit: "Wide", sizes: W, note: "A single pleat and a full leg that falls straight onto your shoes.", with: ["p-white", "p-black", "s-white"] },
    { id: "l-ivory", cat: "linen", paper: "leaf", pose: "top", name: "Drawstring Linen Pant", colour: "Ivory", shade: "White", fabric: "Linen", fit: "Relaxed", sizes: L, note: "Soft waist, loose leg. Made for coastlines and very hot afternoons.", with: ["s-navy", "s-white", "p-black"] },
    { id: "f-green", cat: "formals", paper: "pink", pose: "foot", name: "Bottle Green Jacket", colour: "Bottle green", shade: "Green", fabric: "Wool blend", fit: "Tailored", sizes: J, note: "Two buttons and a proper lapel. It does what a navy jacket does, and people remember it.", with: ["f-white", "j-black", "f-teal"] },
    { id: "j-black", cat: "jeans", paper: "marigold", pose: "flat", name: "Slim Black Jean", colour: "Washed black", shade: "Black", fabric: "Stretch denim", fit: "Slim", sizes: W, note: "Black that has already softened. The hem turns up to show a pale grey inside.", with: ["f-green", "s-stripe", "p-camel"] },
    { id: "f-white", cat: "formals", paper: "tomato", pose: "flat", name: "White Dress Shirt", colour: "White", shade: "White", fabric: "Cotton poplin", fit: "Slim", sizes: ["38", "39", "40", "42", "44"], note: "A spread collar that holds its shape with a tie or without one.", with: ["f-green", "f-suit", "f-teal"] },
    { id: "s-stripe", cat: "shirts", paper: "sky", pose: "foot", name: "Brick Stripe Shirt", colour: "Brick and cream", shade: "Red", fabric: "Cotton", fit: "Regular", sizes: L, note: "Wide stripes, a chest pocket and long sleeves that roll well.", with: ["j-indigo", "l-ivory", "j-black"] },
    { id: "s-oxford", cat: "shirts", paper: "leaf", pose: "flat", name: "Fine Stripe Shirt", colour: "Sky blue", shade: "Blue", fabric: "Cotton", fit: "Regular", sizes: L, note: "From across the room it is plain blue. Up close it is a hairline stripe.", with: ["l-sand", "j-dark", "f-teal"] },
    { id: "s-grey", cat: "shirts", paper: "pink", pose: "flat", name: "Open Neck Linen Shirt", colour: "Ash grey", shade: "Grey", fabric: "Linen", fit: "Relaxed", sizes: L, note: "A small notch at the neck, no buttons at all. Pull it on and go.", with: ["j-mid", "l-ivory", "j-black"] },
    { id: "p-grey", cat: "polos", paper: "marigold", pose: "foot", name: "Classic Polo", colour: "Grey melange", shade: "Grey", fabric: "Cotton piqué", fit: "Regular", sizes: L, note: "A soft flecked grey that goes with every pair of jeans on this site.", with: ["j-straight", "j-black", "l-tan"] },
    { id: "s-white", cat: "shirts", paper: "tomato", pose: "flat", name: "Collarless Linen Shirt", colour: "Natural white", shade: "White", fabric: "Linen", fit: "Relaxed", sizes: L, note: "Three buttons, short sleeves and nothing to iron flat. It looks better slightly creased.", with: ["l-sand", "j-mid", "l-tan"] },
    { id: "f-suit", cat: "formals", paper: "sky", pose: "flat", name: "Double Breasted Suit", colour: "Black", shade: "Black", fabric: "Wool blend", fit: "Tailored", sizes: J, note: "Six buttons and a peak lapel, for when the invitation says formal and means it.", with: ["f-white", "f-check", "f-teal"] },
    { id: "j-dark", cat: "jeans", paper: "leaf", pose: "flat", name: "Slim Dark Jean", colour: "Dark blue", shade: "Navy", fabric: "Stretch denim", fit: "Slim", sizes: W, note: "Dark, even and quiet. The jean to wear with a jacket.", with: ["s-oxford", "p-white", "f-navy"] }
  ];
  /* The wall on the home page. The first and sixth are shown large. */
  window.WALL = ["f-green", "p-white", "s-white", "j-indigo", "f-teal", "l-sand", "s-stripe", "p-grey", "f-check", "l-tan"];
  window.OCCASIONS = [
    { name: "A weekend away", paper: "sky", line: "Nothing here needs an iron.", pieces: ["s-white", "l-sand", "s-navy"] },
    { name: "Monday morning", paper: "marigold", line: "Smart from the desk, comfortable under it.", pieces: ["f-navy", "s-oxford", "l-sand"] },
    { name: "Somebody’s wedding", paper: "pink", line: "Let the jacket do the talking.", pieces: ["f-green", "f-white", "j-black"] },
    { name: "Dinner, no plan", paper: "tomato", line: "Dark denim gets you in anywhere.", pieces: ["f-check", "j-indigo", "s-blue"] }
  ];
})();

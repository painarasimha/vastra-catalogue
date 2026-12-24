/* ------------------------------------------------------------------
   SHOP DETAILS AND PRODUCTS ARE ALL IN THIS FILE.
   (The big photos on the home page are set in index.html. If you remove one of those pieces, the site shows another.)
   Leave a value as "" and the site says it is still to come.
------------------------------------------------------------------- */
window.STORE = {
  name: "Vastra",
  url: "https://painarasimha.github.io/vastra-catalogue/",   // where the site lives, used for link previews
  whatsapp: "",          // country code + number, digits only, e.g. "9198XXXXXXXX"
  phone: "",
  address: "",
  mapLink: "",           // Google Maps share link
  hours: "",             // e.g. "Monday to Saturday, 10 am to 9 pm"
  sampleNotice: true     // set to false once the real pieces and photos are in
};

window.CATEGORIES = {
  jeans:   { name: "Jeans",       line: "Slim, straight and tapered, from raw-looking indigo to washed black." },
  shirts:  { name: "Shirts",      line: "Collarless linen for the heat, stripes for everything else." },
  polos:   { name: "Polos",       line: "Clean collars and no loud logos." },
  linen:   { name: "Linen", line: "Band collars, drawstrings and plenty of air." },
  formals: { name: "Formals",     line: "Jackets, a suit, trousers and the shirt that goes under them." }
};

/* The colour filter. Each piece uses one of these names in "shade". */
window.SHADES = {
  White: "#ffffff", Grey: "#a9adb3", Black: "#1d1c22", Blue: "#6f97cf",
  Navy: "#24375f", Green: "#1f5145", Tan: "#c1a383", Red: "#a5604f"
};

(function () {
  var W = ["30", "32", "34", "36", "38"], L = ["S", "M", "L", "XL", "XXL"], J = ["38", "40", "42", "44"];
  /* TO ADD A PIECE, copy this example, change it and paste it at the top of the list below:

    { id: "blue-shirt", photo: "blue-shirt.jpg", cat: "shirts", name: "Blue Shirt", colour: "Sky blue", shade: "Blue", fabric: "Cotton", fit: "Regular", sizes: L, price: "₹1,999", note: "One line about it.", with: ["j-mid"] },

     id      a short name of its own: small letters, numbers and dashes
     photo   any ordinary photo saved in the img folder. Upright photos look best.
     cat     jeans, shirts, polos, linen or formals. To show it in a second rack too:  also: ["linen"]
     shade   the colour filter it answers to, one of the names in SHADES above
     sizes   W (waist), L (letters), J (jackets), or your own list:  ["39", "40"]
     price, with (ids it goes well with) and also can be left out.
     Pieces that are the same thing in another colour can share a "group", so they link to each other.

     The sample pieces have no "photo" because they use see-through cut-outs instead:
     img/<id>.webp (1400 tall) and img/<id>-s.webp (640 tall), placed by "pose"
     (flat, foot = runs off the bottom, top = hangs from the top). */
  window.PIECES = [
    { id: "j-mid", cat: "jeans", pose: "flat", name: "Slim Tapered Jean", colour: "Mid blue", shade: "Blue", fabric: "Stretch denim", fit: "Slim", sizes: W, note: "The classic weekend blue, faded at the thigh and turned up at the hem.", with: ["s-white", "p-black", "s-grey"] },
    { id: "s-navy", cat: "shirts", also: ["linen"], pose: "flat", name: "Collarless Linen Shirt", colour: "Navy", shade: "Navy", fabric: "Linen", fit: "Relaxed", sizes: L, note: "A hidden placket keeps the front clean. Side vents let it hang loose.", with: ["l-ivory", "l-sand", "j-straight"] },
    { id: "p-camel", cat: "polos", pose: "foot", name: "Ribbed Open Polo", colour: "Camel", shade: "Tan", fabric: "Ribbed cotton knit", fit: "Relaxed", sizes: L, note: "No buttons, just an open collar and a texture you want to touch.", with: ["j-black", "l-ivory", "f-teal"] },
    { id: "l-sand", cat: "linen", pose: "flat", name: "Tailored Drawstring Pant", colour: "Sand", shade: "Tan", fabric: "Linen blend", fit: "Straight", sizes: W, note: "Cut like a trouser and tied like a pyjama. Smart enough for the office.", with: ["s-white", "s-blue", "f-navy"] },
    { id: "f-navy", cat: "formals", pose: "foot", name: "Royal Navy Jacket", colour: "Navy", shade: "Navy", fabric: "Wool blend", fit: "Tailored", sizes: J, note: "A bright navy with a faint check you only see up close.", with: ["f-white", "j-black", "l-sand"] },
    { id: "s-blue", cat: "shirts", also: ["linen"], pose: "flat", name: "Band Collar Linen Shirt", colour: "Pale blue", shade: "Blue", fabric: "Linen", fit: "Relaxed", sizes: L, note: "Knotted buttons all the way down and a small standing collar.", with: ["l-sand", "l-ivory", "j-indigo"] },
    { id: "f-check", cat: "formals", pose: "foot", name: "Windowpane Jacket", colour: "Aubergine check", shade: "Navy", fabric: "Wool blend", fit: "Tailored", sizes: J, note: "One button and a wide blue check over deep aubergine. Keep the rest plain.", with: ["f-white", "j-indigo", "j-black"] },
    { id: "j-indigo", cat: "jeans", pose: "flat", name: "Everyday Tapered Jean", colour: "Deep indigo", shade: "Navy", fabric: "Stretch denim", fit: "Tapered", sizes: W, note: "The pair to start with. Room at the thigh, neat at the ankle, and dark enough for dinner.", with: ["p-white", "s-stripe", "f-check"] },
    { id: "p-white", cat: "polos", pose: "foot", name: "Classic Polo", group: "classic-polo", colour: "White", shade: "White", fabric: "Cotton piqué", fit: "Regular", sizes: L, note: "The easy answer when a shirt is too much and a T-shirt is not enough.", with: ["j-indigo", "l-tan", "j-dark"] },
    { id: "p-black", cat: "polos", pose: "foot", name: "Classic Polo", group: "classic-polo", colour: "Black", shade: "Black", fabric: "Cotton piqué", fit: "Regular", sizes: L, note: "White buttons on black. Wear it with chinos on Friday and jeans on Saturday.", with: ["l-tan", "j-mid", "j-dark"] },
    { id: "f-teal", cat: "formals", pose: "top", name: "Deep Teal Trouser", colour: "Teal", shade: "Green", fabric: "Wool blend", fit: "Slim", sizes: W, note: "Hemmed to sit just above a brown shoe.", with: ["f-white", "s-oxford", "p-camel"] },
    { id: "j-straight", cat: "jeans", pose: "flat", name: "Straight Leg Jean", colour: "Washed blue", shade: "Blue", fabric: "Cotton denim", fit: "Straight", sizes: W, note: "The same width from knee to hem, with a slightly faded front.", with: ["p-grey", "s-navy"] },
    { id: "l-tan", cat: "linen", pose: "top", name: "Pleated Linen Pant", colour: "Tan", shade: "Tan", fabric: "Linen blend", fit: "Wide", sizes: W, note: "A single pleat and a full leg that falls straight onto your shoes.", with: ["p-white", "p-black", "s-white"] },
    { id: "l-ivory", cat: "linen", pose: "top", name: "Drawstring Linen Pant", colour: "Ivory", shade: "White", fabric: "Linen", fit: "Relaxed", sizes: L, note: "Soft waist, loose leg. Made for coastlines and very hot afternoons.", with: ["s-navy", "s-white", "p-black"] },
    { id: "f-green", cat: "formals", pose: "foot", name: "Bottle Green Jacket", colour: "Bottle green", shade: "Green", fabric: "Wool blend", fit: "Tailored", sizes: J, note: "Two buttons and a proper lapel. It does what a navy jacket does, and people remember it.", with: ["f-white", "j-black", "f-teal"] },
    { id: "j-black", cat: "jeans", pose: "flat", name: "Slim Black Jean", colour: "Washed black", shade: "Black", fabric: "Stretch denim", fit: "Slim", sizes: W, note: "Black that has already softened. The hem turns up to show a pale grey inside.", with: ["f-green", "s-stripe", "p-camel"] },
    { id: "f-white", cat: "formals", also: ["shirts"], pose: "flat", name: "White Dress Shirt", colour: "White", shade: "White", fabric: "Cotton poplin", fit: "Slim", sizes: ["38", "39", "40", "42", "44"], note: "A spread collar that holds its shape with a tie or without one.", with: ["f-green", "f-suit", "f-teal"] },
    { id: "s-stripe", cat: "shirts", pose: "foot", name: "Brick Stripe Shirt", colour: "Brick and cream", shade: "Red", fabric: "Cotton", fit: "Regular", sizes: L, note: "Wide stripes, a chest pocket and long sleeves that roll well.", with: ["j-indigo", "l-ivory", "j-black"] },
    { id: "s-oxford", cat: "shirts", pose: "flat", name: "Fine Stripe Shirt", colour: "Sky blue", shade: "Blue", fabric: "Cotton", fit: "Regular", sizes: L, note: "From across the room it is plain blue. Up close it is a hairline stripe.", with: ["l-sand", "j-dark", "f-teal"] },
    { id: "s-grey", cat: "shirts", also: ["linen"], pose: "flat", name: "Open Neck Linen Shirt", colour: "Ash grey", shade: "Grey", fabric: "Linen", fit: "Relaxed", sizes: L, note: "A small notch at the neck, no buttons at all. Pull it on and go.", with: ["j-mid", "l-ivory", "j-black"] },
    { id: "p-grey", cat: "polos", pose: "foot", name: "Classic Polo", group: "classic-polo", colour: "Grey melange", shade: "Grey", fabric: "Cotton piqué", fit: "Regular", sizes: L, note: "A soft flecked grey that goes with every pair of jeans on this site.", with: ["j-straight", "j-black", "l-tan"] },
    { id: "s-white", cat: "shirts", also: ["linen"], pose: "flat", name: "Collarless Linen Shirt", colour: "Natural white", shade: "White", fabric: "Linen", fit: "Relaxed", sizes: L, note: "Three buttons, short sleeves and nothing to iron flat. It looks better slightly creased.", with: ["l-sand", "j-mid", "l-tan"] },
    { id: "f-suit", cat: "formals", pose: "flat", name: "Double Breasted Suit", colour: "Black", shade: "Black", fabric: "Wool blend", fit: "Tailored", sizes: J, note: "Six buttons and a peak lapel, for when the invitation says formal and means it.", with: ["f-white", "f-check", "f-teal"] },
    { id: "j-dark", cat: "jeans", pose: "flat", name: "Slim Dark Jean", colour: "Dark blue", shade: "Navy", fabric: "Stretch denim", fit: "Slim", sizes: W, note: "Dark, even and quiet. The jean to wear with a jacket.", with: ["s-oxford", "p-white", "f-navy"] }
  ];
  /* Pieces with a full photo as well as a cut-out. "at" is the part of the photo to keep in view.
     Remove a line if a piece has no such photo. The first ones are shown largest in the catalogue. */
  window.SCENES = {
    "s-blue": "50% 45%", "l-tan": "50% 72%", "f-suit": "50% 30%", "s-stripe": "50% 45%",
    "s-white": "50% 45%", "s-navy": "50% 45%", "s-grey": "50% 45%"
  };
  /* Outfits on the home page. Each [ ] is one part of the outfit: the first piece shows,
     and "Try another" steps through the rest. */
  window.OCCASIONS = [
    { name: "A weekend away", line: "Nothing here needs an iron.", pieces: [["s-white", "s-blue", "s-navy", "s-grey"], ["l-sand", "l-tan", "l-ivory"]] },
    { name: "Monday morning", line: "Smart from the desk, comfortable under it.", pieces: [["s-oxford", "f-white", "p-white"], ["j-dark", "l-sand", "j-indigo"]] },
    { name: "Somebody’s wedding", line: "Let the jacket do the talking.", pieces: [["f-suit", "f-green", "f-navy"], ["f-white", "s-oxford"]] },
    { name: "Dinner, no plan", line: "Dark denim gets you in anywhere.", pieces: [["f-check", "f-navy", "f-green"], ["j-indigo", "j-black", "j-dark"]] }
  ];
})();

// functions/seedStripeProducts.js
const { db } = require('./config/firebase');
// const admin = require("firebase-admin");
const stripe = require("stripe")("sk_test_51R6xI8GducpSUtl1aexmfrqQ4CntMShJY1fsRzRGg0FpBGQkuse6Udrj37e6nSA5q5pPoAxKKrz5phEaOY9mdjqL00tz0mI6A5");
const { collection, query, getDocs, updateDoc, doc, setDoc, getDoc } = require("firebase/firestore");

// // Init Firebase Admin
// admin.initializeApp({ projectId: "investor-lens" }); // from .firebaserc
// const db = admin.firestore();

async function seedStripeProducts() {
  try {
    const products = await stripe.products.list({ limit: 100 });

    for (const product of products.data) {
      const productRef = doc(collection(db, "products"), product.id);

      const fullProductData = {
        id: product.id,
        active: product.active,
        created: product.created,
        description: product.description,
        images: product.images,
        livemode: product.livemode,
        metadata: product.metadata,
        name: product.name,
        object: product.object,
        package_dimensions: product.package_dimensions || null,
        shippable: product.shippable,
        statement_descriptor: product.statement_descriptor,
        tax_code: product.tax_code,
        type: product.type,
        unit_label: product.unit_label,
        updated: product.updated,
        url: product.url,
      };

      await setDoc(productRef, fullProductData);
      console.log(`✅ Added product: ${product.id}`);

      // Get prices for each product
      const prices = await stripe.prices.list({ product: product.id });

      for (const price of prices.data) {
        const priceRef = doc(collection(productRef, "prices"), price.id);

        const fullPriceData = {
          id: price.id,
          active: price.active,
          billing_scheme: price.billing_scheme,
          created: price.created,
          currency: price.currency,
          custom_unit_amount: price.custom_unit_amount || null,
          livemode: price.livemode,
          lookup_key: price.lookup_key,
          metadata: price.metadata,
          nickname: price.nickname,
          object: price.object,
          product: price.product,
          recurring: price.recurring || null,
          tax_behavior: price.tax_behavior,
          tiers: price.tiers || [],
          tiers_mode: price.tiers_mode,
          transform_quantity: price.transform_quantity || null,
          type: price.type,
          unit_amount: price.unit_amount,
          unit_amount_decimal: price.unit_amount_decimal,
        };

        await setDoc(priceRef, fullPriceData);
        console.log(`  ↳ Added price: ${price.id}`);
      }
    }

    console.log("✅ Firestore seeding complete.");
  } catch (err) {
    console.error("❌ Error seeding Firestore:", err.message);
  }
}

seedStripeProducts();
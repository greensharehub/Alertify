const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const admin = require('firebase-admin');
const Stripe = require('stripe');
const stripe = Stripe('YOUR_STRIPE_SECRET_KEY');

const serviceAccount = require('./firebase-service-account.json');
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Add product
app.post('/products', async (req, res) => {
  const { userId, url, targetPrice } = req.body;
  const docRef = db.collection('products').doc();
  await docRef.set({ userId, url, targetPrice, lastPrice: null, createdAt: new Date() });
  res.send({ id: docRef.id });
});

// List products
app.get('/products/:userId', async (req, res) => {
  const snapshot = await db.collection('products').where('userId', '==', req.params.userId).get();
  const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  res.send(products);
});

// Stripe subscription
app.post('/create-subscription', async (req, res) => {
  const { email, priceId } = req.body;
  const customer = await stripe.customers.create({ email });
  const subscription = await stripe.subscriptions.create({
    customer: customer.id,
    items: [{ price: priceId }],
  });
  res.send(subscription);
});

app.listen(3000, () => console.log('Backend running on port 3000'));


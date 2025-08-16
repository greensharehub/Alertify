import { useState, useEffect } from 'react';
import axios from 'axios';
import firebase from 'firebase/app';
import 'firebase/auth';

const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID"
};
if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);

export default function Home() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [url, setUrl] = useState('');
  const [targetPrice, setTargetPrice] = useState('');

  useEffect(() => {
    firebase.auth().onAuthStateChanged(u => setUser(u));
  }, []);

  const addProduct = async () => {
    const res = await axios.post('http://localhost:3000/products', { userId: user.uid, url, targetPrice });
    setProducts([...products, { id: res.data.id, url, targetPrice }]);
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Alertify Dashboard</h1>
      {user ? (
        <div>
          <input value={url} onChange={e => setUrl(e.target.value)} placeholder="Product URL" className="border p-2 mr-2"/>
          <input value={targetPrice} onChange={e => setTargetPrice(e.target.value)} placeholder="Target Price" className="border p-2 mr-2"/>
          <button onClick={addProduct} className="bg-blue-500 text-white p-2">Add Product</button>
          <ul className="mt-4">
            {products.map(p => (
              <li key={p.id}>{p.url} → Target: ${p.targetPrice}</li>
            ))}
          </ul>
        </div>
      ) : (
        <button onClick={() => firebase.auth().signInAnonymously()}>Login</button>
      )}
    </div>
  );
}


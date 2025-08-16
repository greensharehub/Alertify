import requests
from bs4 import BeautifulSoup
import firebase_admin
from firebase_admin import credentials, firestore
import sendgrid
from sendgrid.helpers.mail import Mail

cred = credentials.Certificate('firebase-service-account.json')
firebase_admin.initialize_app(cred)
db = firestore.client()

sg = sendgrid.SendGridAPIClient('YOUR_SENDGRID_KEY')

def check_prices(event, context):
    products = db.collection('products').stream()
    for p in products:
        data = p.to_dict()
        url = data['url']
        target = float(data['targetPrice'])
        r = requests.get(url, headers={'User-Agent':'Mozilla/5.0'})
        soup = BeautifulSoup(r.text, 'html.parser')
        price_text = soup.select_one('#priceblock_ourprice, #priceblock_dealprice')
        if not price_text: continue
        price = float(price_text.text.replace('$','').replace(',','').strip())
        if price <= target:
            message = Mail(
                from_email='alerts@alertify.com',
                to_emails=data['userId']+'@example.com',
                subject='Price Drop Alert!',
                plain_text_content=f'Price dropped for {url} → ${price}'
            )
            sg.send(message)
        db.collection('products').document(p.id).update({'lastPrice': price})


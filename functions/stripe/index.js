const Stripe = require('stripe');
const config = require('../config');
const stripe = Stripe(config.STRIPE_API_SECRET_KEY);

const createBillingPortalSession = async (customerId, returnUrl) => {
    console.log("FROM FIREBASE FUNCTIONS FUNCT", customerId, returnUrl);
    
    try {
        const session = await stripe.billingPortal.sessions.create({
            customer: customerId,
            return_url: `${returnUrl}/profile`,
        });
        return {status: 200, url: session.url}
    } catch (err) {
        return {status: 500, message: `Error creating billing portal session. Error: ${err.message}`}
    }
    
}

module.exports = {createBillingPortalSession}
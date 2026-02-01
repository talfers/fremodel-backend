// The Cloud Functions for Firebase SDK to create Cloud Functions and triggers.
const {getCustomer, getSubscription, updateQueryLimit, setQueryLimit, getProducts} = require("./firebase");
const {createBillingPortalSession} = require("./stripe");
const { setGlobalOptions } = require("firebase-functions/v2");
const {onRequest} = require("firebase-functions/v2/https");
const {onDocumentCreated} = require("firebase-functions/v2/firestore");
const cors = require('cors')({origin: true});
const { log, error } = require("firebase-functions/logger");
const {initializeApp} = require("firebase-admin/app");


// Set the maximum instances to 10 for all functions
setGlobalOptions({ maxInstances: 10 });
initializeApp();


exports.getCustomer = onRequest(async (req, res) => {
    cors(req, res, async () => {
        const { userId } = req.body;
        try {
            let r = await getCustomer(userId);
            if (r.status !== 200) {
                error(r.message);
                return res.status(r.status).send({ message: r.message }); // Correct order
            } else {
                return res.status(r.status).send({ customer: r.customer }); // Correct order
            }
        } catch (err) {
            error(err.message);
            return res.status(500).send({ message: err.message }); // Correct order
        }
    });
});


exports.getSubscription = onRequest(async (req, res) => {
    cors(req, res, async () => {
        const { userId } = req.body;
        try {
            let r = await getSubscription(userId)
            if(r.status !== 200) {
                error(r.message)
                return res.send({message: r.message}).status(r.status)
            }
            else res.send({subscription: r.subscription}).status(r.status)
        } catch(err) {
            error(err.message)
            return res.send({message: err.message}).status(500)
        }
    })
})


exports.getProducts = onRequest(async (req, res) => {
    cors(req, res, async () => {
        try {
            let r = await getProducts();
            if (r.status !== 200) {
                error(r.message);
                return res.status(r.status).send({ message: r.message }); // Correct order
            } else {
                return res.status(r.status).send({ products: r.products }); // Correct order
            }
        } catch (err) {
            error(err.message);
            return res.status(500).send({ message: err.message }); // Correct order
        }
    });
});


exports.setQueryLimit = onDocumentCreated("/customers/{customerId}/subscriptions/{subscriptionId}/invoices/{invoiceId}", async (event) => {
    let params = event.params
    const snapshot = event.data;
    if (!snapshot) {
        log("No data associated with the event");
        return;
    }
    const invoice = snapshot.data();
    let { status, message } = await setQueryLimit(invoice, params.customerId);
    if (status !== 200) error(`Error setting query limit for customer ${params.customerId}. Error: ${message}`)
    else log(message)
});


exports.updateQueryLimit = onRequest(async (req, res) => {
    cors(req, res, async () => {
        const { userId } = req.body;
        try {
            let r = await updateQueryLimit(userId)
            if(r.status !== 200) {
                error(r.message)
                return res.send({message: r.message}).status(r.status)
            }
            else return res.send({message: r.message}).status(r.status)
        } catch(err) {
            error(err.message)
            return res.send({message: err.message}).status(500)
        }
    })
});


exports.createBillingPortalSession = onRequest(async (req, res) => {
    cors(req, res, async () => {
        const { customerId, returnUrl } = req.body;
        try {
            let r = await createBillingPortalSession(customerId, returnUrl)
            if(r.status !== 200) {
                error(r.message)
                return res.send({message: r.message}).status(r.status)
            }
            else return res.send({url: r.url}).status(r.status)
        } catch(err) {
            error(err.message)
            return res.send({message: err.message}).status(500)
        }
    })
    
});
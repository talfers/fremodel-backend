const { log, error } = require('firebase-functions/logger');
const { db } = require('../config/firebase');
const { collection, query, getDocs, updateDoc, doc, setDoc, getDoc } = require("firebase/firestore");


const getCustomer = async (userId) => {
    try {
        const customersCollectionRef = collection(db, 'customers');
        const customersDocRef = doc(customersCollectionRef, userId);
        try {
            const customerDocSnapshot = await getDoc(customersDocRef);
            if (customerDocSnapshot.exists()) {
                let parsedCustomer = {}
                const customerData = customerDocSnapshot.data();
                parsedCustomer.id = userId;
                parsedCustomer.email = customerData.email;
                parsedCustomer.planId = customerData.planId;
                parsedCustomer.priceId = customerData.priceId;
                parsedCustomer.queries = customerData.queries;
                parsedCustomer.stripeId = customerData.stripeId;
                return {status: 200, customer: parsedCustomer};
            } else {
                return {status: 200, customer: null};
            }
        } catch (err) {
            return {status: 500, message: `Error getting customer: ${err.message}`}; 
        }
    } catch (error) {
        return {status: 500, message: `Error getting customer: ${error.message}`};
    }
}


const getSubscription = async (userId) => {
    try {
        const q = query(collection(db, "customers", userId, "subscriptions"));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot) {
            let foundSubs = []
            querySnapshot.forEach(async (sub) => {
                let parsedSub = {}
                let subData = sub.data()
                parsedSub.role = subData.role
                parsedSub.plan = subData.items.slice(-1)[0]
                parsedSub.status = subData.status
                parsedSub.current_period_end = subData.current_period_end.seconds
                parsedSub.current_period_end_date = new Date(subData.current_period_end.seconds * 1000).toLocaleDateString("en-US")
                parsedSub.current_period_start =  subData.current_period_start.seconds 
                parsedSub.current_period_start_date = new Date(subData.current_period_start.seconds * 1000).toLocaleDateString("en-US")
                foundSubs.push(parsedSub)
            })
            let chosenSub = null
            if (foundSubs.length > 1) {
                let activeSubs = foundSubs.filter(c => c.status === 'active');
                if (activeSubs.length === 0) {
                    chosenSub = foundSubs[foundSubs.length-1]
                } else if (activeSubs.length > 1) {
                    chosenSub = activeSubs[activeSubs.length-1]
                } else {
                    chosenSub = activeSubs[0]
                }
            } else if (foundSubs.length === 0) {
                chosenSub = null
            }
            else {
                chosenSub = foundSubs[0]
            }
            return {status: 200, subscription: chosenSub};
        } else {
            return {status: 200, subscription: null};
        }
        
    } catch (error) {
        return {status: 500, message: `Error getting subscription: ${error.message}`};
    }
}


const getProducts = async () => {
    try {
        const productsRef = collection(db, 'products');
        const productsQuerySnapshot = await getDocs(productsRef);
        const productsWithPrices = [];

        for (const productDoc of productsQuerySnapshot.docs) {
            let p = productDoc.data();
            p.productId = productDoc.id
            p.name = p.name.replace(' Plan', '')
            p.up_to = p.metadata.queries
            p.icon = p.name;
            const pricesRef = collection(db, 'products', productDoc.id, 'prices');
            const pricesQuerySnapshot = await getDocs(pricesRef);
            const prices = {};
            pricesQuerySnapshot.forEach((priceDoc) => {
                let priceData = priceDoc.data()
                prices.priceId = priceDoc.id
                prices.priceData = {
                    unit_amount: priceData.unit_amount
                }
            });
            const productWithPrices = {
                ...p,
                prices,
            };

            productsWithPrices.push(productWithPrices);
        }
        return {status: 200, products: productsWithPrices};
    } catch (error) {
        return {status: 500, message: `Error getting products: ${error.message}`};
    }
}


const getProduct = async (productId) => {
    try {
        const productCollectionRef = collection(db, 'products');
        const productDocRef = doc(productCollectionRef, productId);

        try {
            const productDocSnapshot = await getDoc(productDocRef);
            
            if (productDocSnapshot.exists()) {
                const productData = productDocSnapshot.data();
                return productData
            } else {
                error('Error!', productDocSnapshot);
            }
        } catch(err) {
            error(`Error getting product! Error: ${err.message}`);
        }

    } catch (err) {   
        error(`Error getting product! Error: ${err.message}`);

    }
}


const setQueryLimit = async (invoice, customerId) => {
    try {
        let data = invoice.lines.data
        let price = data[data.length-1].plan.id
        let plan = data[data.length-1].plan.product
        let product = await getProduct(plan)
        if (!product) {
            return {status: 500, message: `Error getting product! Check function logs`};
        }
        let queries = product.metadata.queries
        const customerDocRef = doc(db, 'customers', customerId);
        await setDoc(customerDocRef, {
            queries, 
            planId: plan, 
            priceId: price
        }, 
        {merge: true}
        )
        return { status: 200, message: 'Successfully set query limit!' }
        
    } catch (error) {
        return {status: 500, message: `Error adding limits: ${error.message}`};
    }
}


const updateQueryLimit = async (userId) => {
    try {
        const customersCollectionRef = collection(db, 'customers');
        const customersDocRef = doc(customersCollectionRef, userId);
        const customerDocSnapshot = await getDoc(customersDocRef);
        
        if (customerDocSnapshot.exists()) {
            const customerData = customerDocSnapshot.data();
            let newQueryNumber = customerData.queries
            if (newQueryNumber<=0) {
                newQueryNumber = 0
            } else {
                newQueryNumber = newQueryNumber - 1
            }
            try {
                await updateDoc(customersDocRef, {
                    'queries': newQueryNumber
                });
                return {status: 200, message: 'Queries successfully updated!'};
            } catch (error) {
                return {status: 500, message: `Error updating queries: ${error.message}`};
            }
        } else {
            return {status: 500, message: `Error customer not found: ${error.message}`};
        }

    } catch (error) {
        return {status: 500, message: `Error getting customer: ${error.message}`};
    }
}


module.exports = {setQueryLimit, updateQueryLimit, getSubscription, getCustomer, getProducts}
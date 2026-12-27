// =================================
// MY KHATA - MAIN APPLICATION
// =================================

// FIREBASE CONFIGURATION
// Replace these details with your Firebase project details.

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.firebasestorage.app",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// INITIALIZE FIREBASE

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

// Enable offline cache where supported
db.enablePersistence({
    synchronizeTabs: true
}).catch(error => {
    console.log("Offline persistence:", error.code);
});

// APP VARIABLES

let confirmationResult = null;
let selectedCustomer = null;
let customers = [];
let transactions = [];

const $ = id => document.getElementById(id);

const userPath = () =>
    db.collection("users").doc(auth.currentUser.uid);

const customerPath = id =>
    userPath().collection("customers").doc(id);

const transactionPath = id =>
    customerPath(id).collection("transactions");


// =================================
// 1. OTP LOGIN
// =================================

async function sendOTP() {

    const phone = $("phone").value.trim();

    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
        alert("Enter number with country code. Example: +919876543210");
        return;
    }

    try {

        if (!window.recaptchaVerifier) {
            window.recaptchaVerifier =
                new firebase.auth.RecaptchaVerifier(
                    "recaptcha-container",
                    { size: "normal" }
                );
        }

        const verifier = window.recaptchaVerifier;

        await verifier.render();

        confirmationResult =
            await auth.signInWithPhoneNumber(phone, verifier);

        $("loginMessage").innerText =
            "OTP sent successfully!";

    } catch (error) {

        console.error(error);

        alert("OTP Error: " + error.message);

        if (window.recaptchaVerifier) {
            window.recaptchaVerifier.clear();
            window.recaptchaVerifier = null;
        }
    }
}


// VERIFY OTP

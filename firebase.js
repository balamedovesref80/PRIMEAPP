
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";


import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    collection,
    query,
    where,
    getDocs,
    limit,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";



// FIREBASE CONFIG
const firebaseConfig = {
    apiKey: "AIzaSyDyBd98ObxleUR6euDw-AOcLUKFVQUi7pA",
    authDomain: "primeapp-e2ba1.firebaseapp.com",
    projectId: "primeapp-e2ba1",
    storageBucket: "primeapp-e2ba1.firebasestorage.app",
    messagingSenderId: "920706217570",
    appId: "1:920706217570:web:1e7af337b2522dd37e433b",
    measurementId: "G-7WKCWYFE6W"
};


// FIREBASE BAĞLANTISI
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


// ELEMENTLƏR
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const authMessage = document.getElementById("authMessage");

const welcomeScreen = document.querySelector(".welcome-screen");
const mainApp = document.getElementById("mainApp");

const showLogin = document.getElementById("showLogin");
const showRegister = document.getElementById("showRegister");


// QEYDİYYAT VƏ GİRİŞ FORMALARI
showLogin.addEventListener("click", () => {
    registerForm.style.display = "none";
    loginForm.style.display = "block";

    document.querySelector(".auth-card h2").textContent = "Xoş gəlmisən";
    document.querySelector(".auth-description").textContent =
        "Hesabına daxil ol.";

    authMessage.textContent = "";
});

showRegister.addEventListener("click", () => {
    loginForm.style.display = "none";
    registerForm.style.display = "block";

    document.querySelector(".auth-card h2").textContent = "Hesabını yarat";
    document.querySelector(".auth-description").textContent =
        "PRIMEAPP dünyasına xoş gəlmisən!";

    authMessage.textContent = "";
});


// QEYDİYYAT
registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const button = registerForm.querySelector("button[type='submit']");

    try {
        button.disabled = true;
        button.textContent = "HESAB YARADILIR...";

        authMessage.textContent = "Qeydiyyat aparılır...";
        authMessage.style.color = "#00ff99";

        const credential = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        const user = credential.user;
        const fullName = firstName + " " + lastName;

        await updateProfile(user, {
            displayName: fullName
        });

        // ƏSAS İSTİFADƏÇİ PROFİLİ
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            firstName: firstName,
            lastName: lastName,
            email: email,
            createdAt: serverTimestamp()
        });

        // PRIME SOCIAL PROFİLİ
        await setDoc(doc(db, "socialProfiles", user.uid), {
            uid: user.uid,
            displayName: fullName,

            // Məxfilik ilkin olaraq bağlıdır
            discoverable: false,
            nearbyEnabled: false,

            // Məkan məlumatı ilkin olaraq boşdur
            location: null,

            createdAt: serverTimestamp()
        });

        authMessage.textContent =
            "Qeydiyyat uğurla tamamlandı!";

        authMessage.style.color = "#00ff99";

    } catch (error) {
        console.error(error);

        authMessage.style.color = "#ff5555";
        authMessage.textContent = getErrorMessage(error);

    } finally {
        button.disabled = false;
        button.textContent = "QEYDİYYAT";
    }
});


// GİRİŞ
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    const button = loginForm.querySelector("button[type='submit']");

    try {
        button.disabled = true;
        button.textContent = "DAXİL OLUNUR...";

        authMessage.textContent = "Hesab yoxlanılır...";
        authMessage.style.color = "#00ff99";

        await signInWithEmailAndPassword(auth, email, password);

    } catch (error) {
        console.error(error);

        authMessage.style.color = "#ff5555";
        authMessage.textContent = getErrorMessage(error);

    } finally {
        button.disabled = false;
        button.textContent = "DAXİL OL";
    }
});


// XƏTA MESAJLARI
function getErrorMessage(error) {
    const messages = {
        "auth/email-already-in-use": "Bu e-poçt artıq qeydiyyatdan keçib.",
        "auth/invalid-email": "E-poçt ünvanı düzgün deyil.",
        "auth/weak-password": "Şifrə ən azı 6 simvol olmalıdır.",
        "auth/user-not-found": "Belə hesab tapılmadı.",
        "auth/wrong-password": "Şifrə yanlışdır.",
        "auth/invalid-credential": "E-poçt və ya şifrə yanlışdır.",
        "auth/network-request-failed": "İnternet bağlantısını yoxla.",
        "auth/too-many-requests": "Çox sayda cəhd edildi. Bir az sonra yoxla."
    };

    return messages[error.code] || "Xəta: " + error.message;
}


// PROFİL ADLARINI EKRANA YAZ
function updateSocialName(name) {
    const socialName = document.querySelector(".ps-user h3");
    const socialAvatar = document.querySelector(".ps-avatar");
    const socialTopAvatar = document.querySelector(".ps-profile-avatar");

    if (socialName) socialName.textContent = name;
    if (socialAvatar) socialAvatar.textContent = name.charAt(0).toUpperCase();
    if (socialTopAvatar) socialTopAvatar.textContent = name.charAt(0).toUpperCase();
}


// İSTİFADƏÇİ VƏ PANEL
onAuthStateChanged(auth, async (user) => {
    if (user) {
        welcomeScreen.style.display = "none";
        mainApp.style.display = "block";

        const nameElement = document.querySelector(".profile > span:last-child");
        const avatar = document.querySelector(".avatar");
        const heroTitle = document.querySelector(".hero-panel h1");

        const name = user.displayName || user.email;

        if (nameElement) nameElement.textContent = name;
        if (avatar) avatar.textContent = name.charAt(0).toUpperCase();
        if (heroTitle) heroTitle.textContent = "Xoş gəlmisən, " + name + "!";

        updateSocialName(name);

        try {
            // Mövcud sosial profili yoxla
            const socialRef = doc(db, "socialProfiles", user.uid);
            const socialSnapshot = await getDoc(socialRef);

            // Əvvəlki istifadəçilər üçün profil yoxdursa yarat
            if (!socialSnapshot.exists()) {
                await setDoc(socialRef, {
                    uid: user.uid,
                    displayName: name,
                    discoverable: false,
                    nearbyEnabled: false,
                    location: null,
                    createdAt: serverTimestamp()
                });
            }

            console.log("PRIME SOCIAL profili hazırdır!");

        } catch (error) {
            console.error("Sosial profil xətası:", error);
        }

    } else {
        welcomeScreen.style.display = "flex";
        mainApp.style.display = "none";
    }
});


// ÇIXIŞ
window.primeLogout = async function () {
    await signOut(auth);
};

console.log("PRIMEAPP və PRIME SOCIAL hazırdır!");

/* ==================================
   PRIME SOCIAL DISCOVERY SYSTEM
================================== */

const discoverableToggle =
    document.getElementById("discoverableToggle");

const discoverPeopleBtn =
    document.getElementById("discoverPeopleBtn");

const discoverResults =
    document.getElementById("discoverResults");

const discoverStatus =
    document.getElementById("discoverStatus");


// İSTİFADƏÇİNİN GÖRÜNÜRLÜK STATUSUNU YÜKLƏ
onAuthStateChanged(auth, async (user) => {

    if (!user || !discoverableToggle) return;

    try {
        const profileRef = doc(db, "socialProfiles", user.uid);
        const profileSnapshot = await getDoc(profileRef);

        if (profileSnapshot.exists()) {
            discoverableToggle.checked =
                profileSnapshot.data().discoverable === true;
        }

    } catch (error) {
        console.error("Məxfilik məlumatı yüklənmədi:", error);
    }

});


// GÖRÜNÜRLÜYÜ AKTİV / DEAKTİV ET
if (discoverableToggle) {

    discoverableToggle.addEventListener("change", async () => {

        const user = auth.currentUser;

        if (!user) return;

        try {
            discoverableToggle.disabled = true;

            await updateDoc(
                doc(db, "socialProfiles", user.uid),
                {
                    discoverable: discoverableToggle.checked
                }
            );

            discoverStatus.textContent =
                discoverableToggle.checked
                    ? "Profilin axtarışda görünə bilər."
                    : "Profilin artıq axtarışda görünmür.";

        } catch (error) {
            console.error(error);

            discoverableToggle.checked =
                !discoverableToggle.checked;

            discoverStatus.textContent =
                "Dəyişiklik yadda saxlanmadı. Yenidən yoxla.";

        } finally {
            discoverableToggle.disabled = false;
        }

    });

}


// KƏŞFƏ AÇIQ İSTİFADƏÇİLƏRİ AXTAR
if (discoverPeopleBtn) {

    discoverPeopleBtn.addEventListener("click", async () => {

        const user = auth.currentUser;

        if (!user) return;

        discoverPeopleBtn.disabled = true;
        discoverPeopleBtn.textContent = "AÇILIR...";

        discoverResults.innerHTML = "";
        discoverStatus.textContent = "İstifadəçilər axtarılır...";

        try {

            const profilesQuery = query(
                collection(db, "socialProfiles"),
                where("discoverable", "==", true),
                limit(20)
            );

            const result = await getDocs(profilesQuery);

            let foundCount = 0;

            result.forEach((profileDoc) => {

                // Öz profilini nəticələrdə göstərmə
                if (profileDoc.id === user.uid) return;

                const profile = profileDoc.data();

                const card = document.createElement("div");
                card.className = "ps-result-card";

                const title = document.createElement("h3");
                title.textContent =
                    profile.displayName || "PRIMEAPP istifadəçisi";

                const description = document.createElement("p");
                description.textContent = "PRIME SOCIAL üzvü";

                card.appendChild(title);
                card.appendChild(description);

                discoverResults.appendChild(card);

                foundCount++;

            });

            if (foundCount === 0) {

                discoverResults.innerHTML =
                    '<p class="ps-empty-message">Hələ kəşfə açıq başqa istifadəçi tapılmadı.</p>';

                discoverStatus.textContent =
                    "Daha sonra yenidən yoxlaya bilərsən.";

            } else {

                discoverStatus.textContent =
                    foundCount + " istifadəçi tapıldı.";

            }

        } catch (error) {

            console.error("Axtarış xətası:", error);

            discoverStatus.textContent =
                "Axtarış zamanı xəta baş verdi.";

        } finally {

            discoverPeopleBtn.disabled = false;
            discoverPeopleBtn.textContent = "İNSANLARI AXTAR ↗";

        }

    });

}

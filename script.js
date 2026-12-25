
function startApp() {
    const welcome = document.querySelector(".welcome-screen");
    const mainApp = document.getElementById("mainApp");

    welcome.classList.add("welcome-hide");

    setTimeout(() => {
        welcome.style.display = "none";
        mainApp.style.display = "block";

        mainApp.classList.add("app-show");
    }, 700);
}

console.log("PRIMEAPP işə düşdü!");

// PRIME SOCIAL KEÇİDİ

const openSocialCenter = document.getElementById("openSocialCenter");
const closeSocialCenter = document.getElementById("closeSocialCenter");

const socialCenter = document.getElementById("primeSocial");
const dashboard = document.getElementById("mainApp");

if (openSocialCenter && closeSocialCenter && socialCenter && dashboard) {

    openSocialCenter.addEventListener("click", function () {
        dashboard.style.display = "none";
        socialCenter.style.display = "block";

        window.scrollTo(0, 0);
    });

    closeSocialCenter.addEventListener("click", function () {
        socialCenter.style.display = "none";
        dashboard.style.display = "block";

        window.scrollTo(0, 0);
    });

}

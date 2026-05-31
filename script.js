import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* ================= FIREBASE ================= */

const firebaseConfig = {
  apiKey: "AIzaSyBzOhq0N6ph6g28jfC-NlMd74ldyz8AcFI",
  authDomain: "bloodlink-d8a8f.firebaseapp.com",
  projectId: "bloodlink-d8a8f",
  storageBucket: "bloodlink-d8a8f.firebasestorage.app",
  messagingSenderId: "15773234921",
  appId: "1:15773234921:web:79aa27932cc6271b35e278"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/* ================= EMAILJS SAFETY ================= */

const hasEmailJS = typeof window.emailjs !== "undefined";
if (hasEmailJS) {
  emailjs.init({
    publicKey: "GoD5merb9lhnJGaD5"
  });
}

let generatedOTP = "";
window.tempDonorData = null;

/* ================= DISTANCE FUNCTION ================= */

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;

  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/* ================= PAGE LOAD ================= */

document.addEventListener("DOMContentLoaded", function () {
  /* ================= DONOR POPUP ================= */

  const donorModal = document.getElementById("donorModal");
  const openDonor = document.getElementById("openDonor");
  const closeDonor = document.getElementById("closeDonor");
const searchModal = document.getElementById("searchModal");

const openSearch = document.getElementById("openSearch");
const closeSearch = document.getElementById("closeSearch");

if (openSearch && searchModal) {
  openSearch.onclick = () => {
    searchModal.style.display = "flex";
  };
}

if (closeSearch && searchModal) {
  closeSearch.onclick = () => {
    searchModal.style.display = "none";
  };
}


  const warningModal = document.getElementById("warningModal");
  const otpModal = document.getElementById("otpModal");
  const otpInput = document.getElementById("otpInput");
  const verifyOtpBtn = document.getElementById("verifyOtpBtn");

  if (otpModal) otpModal.style.display = "none";
  if (warningModal) warningModal.style.display = "none";

  if (openDonor && donorModal) {
    openDonor.onclick = () => {
      donorModal.style.display = "flex";
    };
  }

  if (closeDonor && donorModal) {
    closeDonor.onclick = () => {
      donorModal.style.display = "none";
    };
  }

  /* ================= REGISTER DONOR ================= */

  const donorForm = document.getElementById("donorForm");

  if (donorForm) {
    donorForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const name = donorForm.querySelector('input[type="text"]')?.value.trim() || "";
      const blood = donorForm.querySelectorAll("select")[0]?.value || "";
      const phone = donorForm.querySelector('input[type="tel"]')?.value.trim() || "";
      const email = document.getElementById("email")?.value.trim() || "";
      const city = donorForm.querySelectorAll("select")[1]?.value || "";
      const ageChecked = document.getElementById("ageCheck")?.checked || false;

      if (name === "" || blood === "" || phone === "" || city === "" || email === "") {
        alert("Please fill all details");
        return;
      }

      if (!ageChecked) {
        alert("You must confirm you are 18+");
        return;
      }

      if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;

          window.tempDonorData = {
            name,
            blood,
            phone,
            email,
            city,
            latitude,
            longitude
          };

          if (donorModal) donorModal.style.display = "none";
          if (otpModal) otpModal.style.display = "none";
          if (warningModal) warningModal.style.display = "flex";
        },
        () => {
          alert("Location access is required for donor registration.");
        }
      );
    });
  }

  /* ================= CONFIRM SAVE + SEND OTP ================= */

  window.confirmWarning = async function () {
    try {
      if (warningModal) warningModal.style.display = "none";

      if (!window.tempDonorData) {
        alert("Donor data is missing. Please fill the form again.");
        return;
      }

      if (!hasEmailJS) {
        alert("Email verification is not available right now.");
        if (donorModal) donorModal.style.display = "flex";
        return;
      }

      const q = query(
        collection(db, "donors"),
        where("phone", "==", window.tempDonorData.phone)
      );

      const snap = await getDocs(q);

      if (!snap.empty) {
        alert("This number is already registered.");
        if (donorModal) donorModal.style.display = "flex";
        return;
      }

      generatedOTP = Math.floor(1000 + Math.random() * 9000).toString();

      console.log("Sending OTP to:", window.tempDonorData.email);
      console.log("Generated OTP:", generatedOTP);

      await emailjs.send("service_zyfahvb", "template_8t0gvls", {
        to_email: window.tempDonorData.email,
        email: window.tempDonorData.email,
        passcode: generatedOTP
      });

      if (otpInput) otpInput.value = "";
      if (otpModal) otpModal.style.display = "flex";
    } catch (error) {
      console.log("EmailJS error:", error);
      alert(error?.text || error?.message || "Something went wrong. Please try again.");
      if (donorModal) donorModal.style.display = "flex";
    }
  };

  /* ================= VERIFY OTP ================= */

  if (verifyOtpBtn) {
    verifyOtpBtn.onclick = async function () {
      const enteredOtp = otpInput?.value.trim() || "";

      if (enteredOtp !== generatedOTP) {
        alert("Invalid OTP");
        return;
      }

      try {
        await addDoc(collection(db, "donors"), window.tempDonorData);

        if (otpModal) otpModal.style.display = "none";

        const successPopup = document.getElementById("successPopup");
        if (successPopup) successPopup.style.display = "flex";

        document.getElementById("donorForm")?.reset();
        if (donorModal) donorModal.style.display = "none";

        window.tempDonorData = null;
        generatedOTP = "";
      } catch (error) {
        console.log(error);
        alert(error?.message || "Something went wrong while saving donor data.");
      }
    };
  }

  window.closeWarning = function () {
    if (warningModal) warningModal.style.display = "none";
    if (donorModal) donorModal.style.display = "flex";
  };

  /* ================= SEARCH PAGE ================= */

  const searchForm = document.getElementById("searchForm");
  const results = document.getElementById("results");

    if (searchForm && results) {

  searchForm.addEventListener("submit", async function (e) {

    e.preventDefault();

    const blood =
      searchForm.querySelectorAll("select")[0].value;

    const city =
      searchForm.querySelectorAll("select")[1].value;

    if (blood === "" || city === "") {

      alert("Please select blood group and city.");
      return;

    }

    localStorage.setItem(
      "bloodSearchData",
      JSON.stringify({
        blood,
        city
      })
    );

    window.location.href = "results.html";

  });

}
    /* ================= SUCCESS POPUP ================= */

    const successPopup = document.getElementById("successPopup");

    const closeSuccess = document.getElementById("closeSuccess");
    if (closeSuccess && successPopup) {
      closeSuccess.onclick = () => {
        successPopup.style.display = "none";
      };
    }

    const okSuccess = document.getElementById("okSuccess");
    if (okSuccess && successPopup) {
      okSuccess.onclick = () => {
        successPopup.style.display = "none";
      };
    }
  });
  const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("bloodlinkLoggedIn");
    sessionStorage.clear();
    window.location.href = "login.html";
  });
}
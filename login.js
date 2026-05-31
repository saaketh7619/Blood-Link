emailjs.init("GoD5merb9lhnJGaD5");

let generatedOTP = "";

const emailInput = document.getElementById("email");
const sendOtpBtn = document.getElementById("sendOtpBtn");

const verifyBtn = document.getElementById("verifyBtn");
const otpInput = document.getElementById("otpInput");

const step2 = document.getElementById("step2");

const message = document.getElementById("message");

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

sendOtpBtn.addEventListener("click", () => {

  const email = emailInput.value.trim();

  if (email === "") {
    message.innerHTML = "Enter email";
    return;
  }

  generatedOTP = generateOTP();

  const templateParams = {
    email: email,
    passcode: generatedOTP,
    time: "15 minutes"
  };

  sendOtpBtn.innerHTML = "Sending...";

  emailjs.send(
    "service_zyfahvb",
    "template_8t0gvls",
    templateParams
  )
    .then(() => {

      sendOtpBtn.innerHTML = "Send OTP";

      step2.style.display = "block";

      message.innerHTML =
        "OTP sent successfully";

    })
    .catch((error) => {

      console.log(error);

      sendOtpBtn.innerHTML = "Send OTP";

      message.innerHTML =
        "Failed to send OTP";

    });

});

verifyBtn.addEventListener("click", () => {

  const enteredOTP = otpInput.value.trim();

  if (enteredOTP === generatedOTP) {

    localStorage.setItem("bloodlinkLoggedIn", "true");

    showSuccessPopup();
  }
  else {

    showFailPopup();

  }

});
// MOBILE NUMBER VALIDATION

const mobileInput = document.getElementById("mobile");

mobileInput.addEventListener("input", () => {

  // remove non-numbers
  mobileInput.value = mobileInput.value.replace(/\D/g, "");

  // limit to 10 digits
  if (mobileInput.value.length > 10) {
    mobileInput.value = mobileInput.value.slice(0, 10);
  }

});


// INTRO SCREEN

const introScreen = document.getElementById("introScreen");

const introVideo = document.getElementById("introVideo");

const skipIntroBtn = document.getElementById("skipIntroBtn");


// START INTRO

function startIntro(){

  successPopup.style.display = "none";

  introScreen.style.display = "flex";

  introVideo.play();

}


// SKIP BUTTON

skipIntroBtn.addEventListener("click", () => {

  window.location.href = "index.html";

});


// VIDEO END

introVideo.addEventListener("ended", () => {

  window.location.href = "index.html";

});

// POPUPS

const successPopup = document.getElementById("successPopup");
const failPopup = document.getElementById("failPopup");

const continueBtn = document.getElementById("continueBtn");
const retryBtn = document.getElementById("retryBtn");


// SUCCESS FUNCTION

function showSuccessPopup() {

  successPopup.style.display = "flex";

}


// FAIL FUNCTION

function showFailPopup() {

  failPopup.style.display = "flex";

}


// CONTINUE BUTTON

continueBtn.addEventListener("click", () => {

startIntro();

});


// RETRY BUTTON

retryBtn.addEventListener("click", () => {

  failPopup.style.display = "none";

});
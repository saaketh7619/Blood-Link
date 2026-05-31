const GEMINI_API_KEY = "AIzaSyDkxlpXCPx-BWyjegIJHaYzSiaxyUjsdsk";

document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("chat-circle")) return;

  const chatbot = document.createElement("div");

  chatbot.innerHTML = `
    <div id="chat-circle">🤖</div>

    <div id="chat-box">
      <div id="chat-head">
        🧠 BloodLink AI
        <span id="chat-close">✖</span>
      </div>

      <div id="chat-body">
        <div class="bot-msg">
          Hello 👋<br><br>
          I am BloodLink AI Assistant.<br><br>
          Ask me about:
          <br><br>
          • Blood donation<br>
          • Nearby donors<br>
          • Blood emergency<br>
          • Blood groups<br>
          • Registration help<br>
          • Donor distance
        </div>
      </div>

      <div id="chat-input-area">
        <input
          id="chat-input"
          type="text"
          placeholder="Ask anything...">

        <button id="chat-send" type="button">
          Send
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(chatbot);

  const circle = chatbot.querySelector("#chat-circle");
  const box = chatbot.querySelector("#chat-box");
  const close = chatbot.querySelector("#chat-close");
  const send = chatbot.querySelector("#chat-send");
  const input = chatbot.querySelector("#chat-input");
  const body = chatbot.querySelector("#chat-body");

  const launcher = document.createElement("div");
  launcher.style.position = "fixed";
  launcher.style.right = "22px";
  launcher.style.bottom = "18px";
  launcher.style.width = "190px";
  launcher.style.height = "185px";
  launcher.style.zIndex = "9999";
  launcher.style.pointerEvents = "none";

  const floatingBubble = document.createElement("div");
  floatingBubble.innerHTML = `
  <div style="position:relative; display:inline-block;">
    BloodLink AI Chatbot
    <div id="bubble-tail"></div>
  </div>
`;

  floatingBubble.style.position = "absolute";
  floatingBubble.style.top = "0px";
  floatingBubble.style.left = "50%";
  floatingBubble.style.transform = "translateX(-50%)";
  floatingBubble.style.background = "#ffffff";
  floatingBubble.style.color = "#d40000";
  floatingBubble.style.padding = "12px 22px";
  floatingBubble.style.borderRadius = "22px";
  floatingBubble.style.fontSize = "16px";
  floatingBubble.style.fontWeight = "bold";
  floatingBubble.style.fontFamily = "Arial";
  floatingBubble.style.border = "2px solid #ff4d4d";
  floatingBubble.style.boxShadow = "0 0 18px rgba(0,0,0,0.15)";
  floatingBubble.style.whiteSpace = "nowrap";
  floatingBubble.style.animation = "floatBubble 2s ease-in-out infinite";
  floatingBubble.style.pointerEvents = "none";

  const style = document.createElement("style");
  style.innerHTML = `
#bubble-tail{
  position:absolute;
  bottom:-17px;
  left:50%;
  transform:translateX(-50%);
  width:0;
  height:0;
  border-left:14px solid transparent;
  border-right:14px solid transparent;
  border-top:17px solid #ff4d4d;
}
#bubble-tail::after{
  content:"";
  position:absolute;
  left:-12px;
  top:-17px;
  width:0;
  height:0;
  border-left:12px solid transparent;
  border-right:12px solid transparent;
  border-top:15px solid white;
}
@keyframes floatBubble {
  0% { transform: translateX(-50%) translateY(0px); }
  50% { transform: translateX(-50%) translateY(-6px); }
  100% { transform: translateX(-50%) translateY(0px); }
}
`;
  document.head.appendChild(style);
  const mobileStyle = document.createElement("style");
mobileStyle.innerHTML = `
@media (max-width: 768px) {
  #chat-box {
    width: 92vw !important;
    right: 4vw !important;
    bottom: 14px !important;
    max-height: 82vh !important;
  }

  #chat-body {
    height: 52vh !important;
    max-height: 52vh !important;
    padding: 12px !important;
  }

  #chat-input-area {
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    padding: 10px !important;
  }

  #chat-input {
    flex: 1 1 auto !important;
    width: auto !important;
    min-width: 0 !important;
    height: 44px !important;
    font-size: 14px !important;
  }

  #chat-send {
    flex: 0 0 auto !important;
    width: auto !important;
    min-width: 78px !important;
    height: 44px !important;
    padding: 0 14px !important;
    font-size: 14px !important;
    white-space: nowrap !important;
    border-radius: 12px !important;
  }

  #chat-head {
    padding: 12px 14px !important;
    font-size: 14px !important;
  }

  #chat-circle {
    width: 74px !important;
    height: 74px !important;
    font-size: 34px !important;
  }

  .bot-msg,
  .user-msg {
    font-size: 14px !important;
    line-height: 1.45 !important;
  }
}
`;
document.head.appendChild(mobileStyle);

  const movedCircle = chatbot.querySelector("#chat-circle");
  movedCircle.style.position = "absolute";
  movedCircle.style.left = "50%";
  movedCircle.style.top = "50px";
  movedCircle.style.transform = "translateX(-50%)";
  movedCircle.style.width = "95px";
  movedCircle.style.height = "95px";
  movedCircle.style.fontSize = "46px";
  movedCircle.style.display = "flex";
  movedCircle.style.alignItems = "center";
  movedCircle.style.justifyContent = "center";
  movedCircle.style.borderRadius = "50%";
  movedCircle.style.cursor = "pointer";
  movedCircle.style.boxShadow = "0 0 25px rgba(255,0,0,0.35)";
  movedCircle.style.pointerEvents = "auto";

  launcher.appendChild(floatingBubble);
  launcher.appendChild(movedCircle);
  document.body.appendChild(launcher);

  const conversationHistory = [];

  function pushHistory(role, text) {
    conversationHistory.push({
      role,
      parts: [{ text }],
    });
    if (conversationHistory.length > 12) conversationHistory.shift();
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function formatMessage(text) {
    return escapeHtml(text).replace(/\n/g, "<br>");
  }

  function addUserMessage(text) {
    body.innerHTML += `
      <div class="user-msg">
        ${formatMessage(text)}
      </div>
    `;
    body.scrollTop = body.scrollHeight;
  }

  function addBotMessage(text) {
    body.innerHTML += `
      <div class="bot-msg">
        ${text}
      </div>
    `;
    body.scrollTop = body.scrollHeight;
  }

  function normalize(text) {
    return String(text)
      .toLowerCase()
      .replace(/[^\w\s+]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function containsAny(msg, words) {
    return words.some((word) => msg.includes(word));
  }

  function detectIntent(rawMessage) {
    const msg = normalize(rawMessage);
    const registrationWords = [
      "register",
      "registration",
      "resgister",
      "resgistration",
      "registe",
      "donate",
      "become donor",
      "become a donor",
      "signup",
      "sign up",
      "join as donor",
      "donor form",
      "help me in registration",
      "help me register",
      "how to register",
      "how do i register",
      "how can i register",
    ];

    const donorSearchWords = [
      "find donor",
      "find donors",
      "search donor",
      "search donors",
      "need donor",
      "need donors",
      "get donor",
      "blood donor near me",
      "nearest donor",
      "nearby donor",
      "show donors",
      "find blood donor",
    ];

    const nearbyWords = [
      "nearby",
      "nearest",
      "distance",
      "location",
      "near me",
      "close donor",
      "donor location",
      "track donor",
      "live location",
      "show donor distance",
    ];

    const emergencyWords = [
      "emergency",
      "urgent",
      "need blood",
      "blood needed",
      "blood emergency",
      "help blood",
      "accident",
      "critical",
    ];

    const donationWords = [

      "donation",
      "blood donation",
      "give blood",
      "can i donate",
      "eligibility",
      "who can donate",
    ];

    const groupWords = [
      "o+",
      "o-",
      "a+",
      "a-",
      "b+",
      "b-",
      "ab+",
      "ab-",
      "blood group",
      "universal donor",
      "universal receiver",
      "rare blood",
    ];

    if (containsAny(msg, registrationWords)) return "registration";

    if (
      containsAny(msg, donorSearchWords) ||
      containsAny(msg, nearbyWords)
    ) {
      return "nearby";
    }

    if (containsAny(msg, emergencyWords)) return "emergency";

    if (containsAny(msg, donationWords)) return "donation";

    if (containsAny(msg, groupWords)) return "bloodgroup";

    if (
      msg.includes("who are you") ||
      msg.includes("what are you") ||
      msg.includes("your name") ||
      msg.includes("about you")
    ) {
      return "identity";
    }

    if (
      msg.includes("how does it work") ||
      msg.includes("how it works") ||
      msg.includes("website works")
    ) {
      return "howitworks";
    }

    if (
      msg.includes("call") ||
      msg.includes("whatsapp") ||
      msg.includes("contact donor") ||
      msg.includes("phone")
    ) {
      return "contact";
    }

    if (msg.includes("thank") || msg.includes("thanks")) {
      return "thanks";
    }

    return "unknown";
  }

  function localReply(rawMessage) {
    const intent = detectIntent(rawMessage);
    const msg = normalize(rawMessage);

    if (msg === "hi" || msg === "hello" || msg === "hey" || msg === "hii" || msg === "hai") {
      return `
Hello 👋<br><br>
I am BloodLink AI Assistant.<br><br>
I can help you with:<br><br>
• donor registration<br>
• nearby donor search<br>
• blood emergencies<br>
• blood groups<br>
• live donor distance
      `;
    }

    if (intent === "identity") {
      return `
I am BloodLink AI Assistant 🤖<br><br>
I help users register as donors, find nearby donors, understand blood groups, and handle blood emergencies faster.
      `;
    }

    if (intent === "registration") {
      return `
To register as a donor:<br><br>
1. Open the <b>Become Donor</b> page<br>
2. Enter your name<br>
3. Select your blood group<br>
4. Enter phone number<br>
5. Enter email<br>
6. Select your city<br>
7. Allow location access<br>
8. Confirm the warning and submit<br><br>
BloodLink uses your details so patients can contact you during emergencies.
      `;
    }

    if (intent === "nearby") {
      return `
Yes. BloodLink can show nearby donors using location.<br><br>
When a donor registers, the app stores their GPS coordinates.<br>
Then the search page calculates the distance and shows the nearest donors first.<br><br>
Example:<br>
• 1.2 km away<br>
• 5.4 km away<br>
• 9.8 km away
      `;
    }

    if (intent === "emergency") {
      return `
In a blood emergency:<br><br>
1. Open <b>Find Blood</b><br>
2. Select the blood group<br>
3. Select the city<br>
4. Search donors<br>
5. Call the nearest donor immediately<br>
6. Use WhatsApp if needed<br><br>
Fast action matters a lot in emergencies.
      `;
    }

    if (intent === "bloodgroup") {
      if (msg.includes("o-")) {
        return `
O- is a very important and rare blood group.<br><br>
It is often treated as a universal donor type for red blood cells in many situations.
        `;
      }

      if (msg.includes("ab+")) {
        return `
AB+ is often called the universal receiver blood group.
        `;
      }

      if (msg.includes("o+")) {
        return `
O+ is one of the most commonly needed blood groups.<br><br>
BloodLink can help you find nearby O+ donors quickly.
        `;
      }

      return `
BloodLink supports all major blood groups.<br><br>
You can search donors by blood group and city from the Find Blood page.
      `;
    }

    if (intent === "donation") {
      return `
Basic blood donation guidance:<br><br>
• Donor should usually be 18+<br>
• Donor should be healthy<br>
• Eat and drink properly before donation<br>
• Follow blood bank rules<br><br>
Blood donation can save lives ❤️
      `;
    }

    if (intent === "contact") {
      return `
BloodLink lets users contact donors quickly.<br><br>
You can call donors directly or open WhatsApp from the search results.
      `;
    }

    if (intent === "howitworks") {
      return `
BloodLink works in 3 simple steps:<br><br>
1. Donors register with blood group and location<br>
2. Users search by blood group and city<br>
3. The nearest donors appear first<br><br>
Then users can call or WhatsApp the donor directly.
      `;
    }

    if (intent === "thanks") {
      return `
You're welcome ❤️<br><br>
BloodLink is here to help save lives.
      `;
    }

    return `
I can help with BloodLink questions like:<br><br>
• how to register as donor<br>
• help me in registration<br>
• can this website track donor location<br>
• how to find nearest blood donor<br>
• what to do in blood emergency<br>
• who are you<br><br>
Ask in any normal sentence — I will understand the intent.
    `;
  }

  async function getGeminiReply(userMessage) {
    const intent = detectIntent(userMessage);

    const shouldUseLocal =
      intent === "registration" ||
      intent === "nearby" ||
      intent === "emergency" ||
      intent === "donation" ||
      intent === "bloodgroup" ||
      intent === "identity" ||
      intent === "howitworks" ||
      intent === "contact" ||
      intent === "thanks";

    if (shouldUseLocal) {
      return localReply(userMessage);
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `
You are BloodLink AI Assistant.

You only help with BloodLink and blood donation related topics:
- blood donation
- donor registration
- nearby donor finding
- emergency blood help
- blood groups
- donor distance/location
- how BloodLink website works

Rules:
- Reply naturally and clearly.
- Keep answers short but useful.
- If the user is asking about BloodLink, answer directly and practically.
- If the user asks something unrelated, politely redirect back to BloodLink.

User Message:
${userMessage}
                    `,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.4,
              topP: 0.9,
              topK: 40,
              maxOutputTokens: 350,
            },
          }),
        }
      );

      const data = await response.json();

      if (
        data &&
        data.candidates &&
        data.candidates[0] &&
        data.candidates[0].content &&
        data.candidates[0].content.parts &&
        data.candidates[0].content.parts[0] &&
        typeof data.candidates[0].content.parts[0].text === "string"
      ) {
        return data.candidates[0].content.parts[0].text;
      }

      return localReply(userMessage);
    } catch (error) {
      console.log(error);
      return localReply(userMessage);
    }
  }

  async function sendMessage() {
    const text = input.value.trim();
    if (text === "") return;

    addUserMessage(text);
    input.value = "";

    body.innerHTML += `
      <div class="bot-msg" id="typing">
        Typing...
      </div>
    `;

    body.scrollTop = body.scrollHeight;

    send.disabled = true;
    input.disabled = true;

    const reply = await getGeminiReply(text);

    const typing = document.getElementById("typing");
    if (typing) typing.remove();

    addBotMessage(reply);

    pushHistory("user", text);
    pushHistory("model", reply);

    send.disabled = false;
    input.disabled = false;
    input.focus();
  }

  circle.onclick = () => {
    if (box.style.display === "flex") {
      box.style.display = "none";
      floatingBubble.style.display = "block";
    } else {
      box.style.display = "flex";
      floatingBubble.style.display = "none";
      input.focus();
    }
  };

  close.onclick = () => {
    box.style.display = "none";
    floatingBubble.style.display = "block";
  };

  send.onclick = sendMessage;

  input.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      sendMessage();
    }
  });
});
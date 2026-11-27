// ========================================
// GET DATA FROM LOCAL STORAGE
// ========================================

const image = localStorage.getItem("uploadedImage") || "";

const category =
    localStorage.getItem("category") || "";

const skinTone =
    localStorage.getItem("skinTone") || "";

const time =
    localStorage.getItem("time") || "";

const occasion =
    localStorage.getItem("occasion") || "";

const style =
    localStorage.getItem("style") || "";


// ========================================
// SHOW UPLOADED IMAGE
// ========================================

const previewImage =
    document.getElementById("previewImage");

if (image) {

    previewImage.src = image;

} else {

    document.getElementById("verdict").innerHTML =
        "No outfit image was found.";

}


// ========================================
// ANALYZE OUTFIT WITH GEMINI
// ========================================

async function analyzeOutfit() {

    try {

        document.getElementById("verdict").innerHTML =
            "Dressaura is analyzing your outfit...";

        document.getElementById("why").innerHTML =
            "Please wait while Gemini analyzes your outfit.";

        document.getElementById("bestFor").innerHTML = "";
        document.getElementById("notFor").innerHTML = "";
        document.getElementById("suggestions").innerHTML = "";


        // ----------------------------------------
        // CHECK IMAGE
        // ----------------------------------------

        if (!image || !image.startsWith("data:image")) {

            throw new Error(
                "The uploaded clothing image is missing or invalid."
            );

        }


        // ----------------------------------------
        // SEND DATA TO BACKEND
        // ----------------------------------------

        const response = await fetch(
            "https://dressaura-backend.onrender.com/api/analyze",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    image: image,

                    category: category,

                    skinTone: skinTone,

                    time: time,

                    occasion: occasion,

                    style: style

                })
            }
        );


        // ----------------------------------------
        // READ BACKEND RESPONSE
        // ----------------------------------------

        const data = await response.json();


        console.log("Dressaura backend response:", data);


        // ----------------------------------------
        // CHECK RESPONSE
        // ----------------------------------------

        if (!response.ok || !data.success) {

            throw new Error(
                data.error ||
                data.message ||
                "Dressaura AI could not analyze the outfit."
            );

        }


        // ----------------------------------------
        // GET AI RESULT
        // ----------------------------------------

        const result = data.result;


        // ----------------------------------------
        // DISPLAY VERDICT
        // ----------------------------------------

        document.getElementById("verdict").innerHTML =
            result.verdict || "No verdict received.";


        // ----------------------------------------
        // DISPLAY WHY
        // ----------------------------------------

        document.getElementById("why").innerHTML =
            result.why || "No explanation received.";


        // ----------------------------------------
        // DISPLAY BEST FOR
        // ----------------------------------------

        document.getElementById("bestFor").innerHTML =
            (result.bestFor || [])
                .map(item => `<li>${item}</li>`)
                .join("");


        // ----------------------------------------
        // DISPLAY NOT FOR
        // ----------------------------------------

        document.getElementById("notFor").innerHTML =
            (result.notFor || [])
                .map(item => `<li>${item}</li>`)
                .join("");


        // ----------------------------------------
        // DISPLAY SUGGESTIONS
        // ----------------------------------------

        document.getElementById("suggestions").innerHTML =
            (result.suggestions || [])
                .map(item => `<li>${item}</li>`)
                .join("");


        console.log(
            "Dressaura AI analysis completed successfully."
        );

    }


    // ========================================
    // ERROR
    // ========================================

    catch (error) {

        console.error(
            "Dressaura AI Error:",
            error
        );


        document.getElementById("verdict").innerHTML =
            "Unable to analyze the outfit.";


        document.getElementById("why").innerHTML =
            error.message ||
            "Something went wrong while connecting to Dressaura AI.";

    }

}


// ========================================
// START AI ANALYSIS
// ========================================

if (image) {

    analyzeOutfit();

}


// ========================================
// SAVE BUTTON
// ========================================

document.getElementById("save").onclick = function () {

    alert("Outfit saved successfully!");

    window.location.href = "wardrobe.html";

};
// ========================================
// ASK DRESSAURA CHAT
// ========================================

const chatInput =
    document.getElementById("chatInput");

const askButton =
    document.getElementById("askButton");

const chatMessages =
    document.getElementById("chatMessages");


// ========================================
// ADD MESSAGE TO CHAT
// ========================================

function addChatMessage(message, type) {

    const messageDiv =
        document.createElement("div");

    messageDiv.classList.add(
        "chat-message",
        type === "user"
            ? "user-message"
            : "ai-message"
    );

    messageDiv.textContent = message;

    chatMessages.appendChild(messageDiv);

    // Automatically scroll to newest message
    chatMessages.scrollTop =
        chatMessages.scrollHeight;
}


// ========================================
// ASK DRESSAURA
// ========================================

async function askDressauraQuestion() {

    const question =
        chatInput.value.trim();


    // ----------------------------------------
    // CHECK QUESTION
    // ----------------------------------------

    if (!question) {

        return;

    }


    // ----------------------------------------
    // SHOW USER MESSAGE
    // ----------------------------------------

    addChatMessage(
        question,
        "user"
    );


    // Clear input
    chatInput.value = "";


    // Disable button while AI is thinking
    askButton.disabled = true;

    askButton.textContent = "Thinking...";


    // ----------------------------------------
    // GET CURRENT OUTFIT INFORMATION
    // ----------------------------------------

    const image =
        localStorage.getItem("uploadedImage") || "";

    const category =
        localStorage.getItem("category") || "";

    const skinTone =
        localStorage.getItem("skinTone") || "";

    const time =
        localStorage.getItem("time") || "";

    const occasion =
        localStorage.getItem("occasion") || "";

    const style =
        localStorage.getItem("style") || "";


    // ----------------------------------------
    // SEND TO BACKEND
    // ----------------------------------------

    try {

        const response = await fetch(
            "https://dressaura-backend.onrender.com/api/ask",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    question: question,

                    image: image,

                    category: category,

                    skinTone: skinTone,

                    time: time,

                    occasion: occasion,

                    style: style

                })
            }
        );


        const data =
            await response.json();


        // ----------------------------------------
        // ERROR
        // ----------------------------------------

        if (!response.ok) {

            addChatMessage(
                data.message ||
                "I couldn't answer that right now.",
                "ai"
            );

            return;
        }


        // ----------------------------------------
        // AI ANSWER
        // ----------------------------------------

        addChatMessage(
            data.answer,
            "ai"
        );


    } catch (error) {

        console.error(
            "Ask Dressaura error:",
            error
        );


        addChatMessage(
            "I couldn't connect to Dressaura right now. Please make sure the backend is running.",
            "ai"
        );


    } finally {

        askButton.disabled = false;

        askButton.textContent = "Ask";

        chatInput.focus();

    }

}


// ========================================
// ASK BUTTON
// ========================================

askButton.addEventListener(
    "click",
    askDressauraQuestion
);


// ========================================
// ENTER KEY
// ========================================

chatInput.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {

            event.preventDefault();

            askDressauraQuestion();

        }

    }
);
document.getElementById("tryonBtn").addEventListener("click", async () => {
  const person = document.getElementById("personPhoto").files[0];
  const garment = document.getElementById("garmentPhoto").files[0];
  const status = document.getElementById("tryonStatus");
  const img = document.getElementById("tryonResult");
  const btn = document.getElementById("tryonBtn");

  if (!person || !garment) {
    status.textContent = "Please choose both photos.";
    return;
  }

  const formData = new FormData();
  formData.append("person", person);
  formData.append("garment", garment);

  btn.disabled = true;
  img.style.display = "none";
  status.textContent = "Generating... this can take up to a minute.";

  try {
    const res = await fetch("https://dressaura-backend.onrender.com/api/tryon", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    img.src = data.imageUrl;
    img.style.display = "block";
    status.textContent = "";
  } catch (e) {
    status.textContent = e.message || "Something went wrong.";
  } finally {
    btn.disabled = false;
  }
});
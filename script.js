// Upload Wardrobe Button

const uploadBtn = document.querySelector("button");


uploadBtn.addEventListener("click", function () {

  alert(
    "Welcome to DRESS AURA ✨\n\nUpload your clothes and let AI create your perfect outfit!"
  );


});





// Get Started Button

const startBtn = document.querySelector(".btn");


startBtn.addEventListener("click", function () {

  alert(
    "Let's create your AI wardrobe 👗"
  );


});






// AI Card Dynamic Suggestions


const suggestions = [

  "✔ Perfect for Interview\n✔ Professional Look",

  "✔ Great Party Combination\n✔ Stylish & Elegant",

  "✔ Casual and Comfortable\n✔ Trendy Look",

  "✔ Wedding Ready Outfit\n✔ Premium Style"

];



let cardText = document.querySelector(".ai-card p");



let index = 0;



setInterval(() => {


  cardText.innerHTML = suggestions[index]
    .replaceAll("\n", "<br>");



  index++;


  if (index >= suggestions.length) {

    index = 0;

  }


}, 3000);







// Smooth page animation


window.onload = () => {


  document.querySelector(".hero").style.opacity = "1";


};
function openUpload() {

  window.location.href = "upload.html";

}
function selectGender(gender) {


  localStorage.setItem(
    "gender",
    gender
  );


  alert(
    "✨ " + gender + " style selected"
  );


  window.location.href = "upload.html";


}
(function () {
  const btn = document.getElementById("tryonBtn");
  if (!btn) return;

  const status = document.getElementById("tryonStatus");
  const result = document.getElementById("tryonResult");
  const resultPlaceholder = document.getElementById("resultPlaceholder");

  function setupPreview(inputId, imgId, placeholderId) {
    const input = document.getElementById(inputId);
    const img = document.getElementById(imgId);
    const placeholder = document.getElementById(placeholderId);

    input.addEventListener("change", () => {
      const file = input.files[0];
      if (!file) return;
      img.src = URL.createObjectURL(file);
      img.hidden = false;
      placeholder.hidden = true;
    });
  }

  setupPreview("personPhoto", "personPreview", "personPlaceholder");
  setupPreview("garmentPhoto", "garmentPreview", "garmentPlaceholder");

  btn.addEventListener("click", async () => {
    const person = document.getElementById("personPhoto").files[0];
    const garment = document.getElementById("garmentPhoto").files[0];

    if (!person || !garment) {
      status.textContent = "Please add both photos first.";
      return;
    }

    const formData = new FormData();
    formData.append("person", person);
    formData.append("garment", garment);

    btn.disabled = true;
    btn.textContent = "Generating...";
    status.textContent = "This can take up to a minute. Please wait.";
    result.hidden = true;
    resultPlaceholder.hidden = false;

    try {
      const res = await fetch("https://dressaura-backend.onrender.com/api/tryon", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      console.log("Try-on response:", data);
      if (!res.ok) throw new Error(data.error);

      result.src = data.imageUrl;
      result.hidden = false;
      resultPlaceholder.hidden = true;
      status.textContent = "";
    } catch (e) {
      status.textContent = e.message || "Something went wrong. Please try again.";
    } finally {
      btn.disabled = false;
      btn.textContent = "Try it on";
    }
  });
})();
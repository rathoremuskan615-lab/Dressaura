// Upload Wardrobe Button

const uploadBtn = document.querySelector("button");


uploadBtn.addEventListener("click", function(){

alert(
"Welcome to DRESS AURA ✨\n\nUpload your clothes and let AI create your perfect outfit!"
);


});





// Get Started Button

const startBtn = document.querySelector(".btn");


startBtn.addEventListener("click", function(){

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



setInterval(()=>{


cardText.innerHTML = suggestions[index]
.replaceAll("\n","<br>");



index++;


if(index >= suggestions.length){

index = 0;

}


},3000);







// Smooth page animation


window.onload = ()=>{


document.querySelector(".hero").style.opacity="1";


};
function openUpload(){

window.location.href="upload.html";

}
function selectGender(gender){


localStorage.setItem(
"gender",
gender
);


alert(
"✨ "+gender+" style selected"
);


window.location.href="upload.html";


}
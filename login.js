function createAccount(){


let name =
document.getElementById("username").value;



let email =
document.getElementById("email").value;



if(name=="" || email==""){

alert("Please fill details");

return;

}



localStorage.setItem(
"loggedIn",
"true"
);



localStorage.setItem(
"userName",
name
);



alert(
"Welcome to DRESS AURA ✨ Unlimited outfit checks activated"
);



window.location.href="index.html";


}
const loginForm = document.getElementById("loginForm");

if (loginForm) {
loginForm.addEventListener("submit", async function (e) {
e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch("https://dressaura-backend.onrender.com/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Login failed.");
            return;
        }

        localStorage.setItem("loggedIn", "true");
        localStorage.setItem("userId", data.user.id);
        localStorage.setItem("userName", data.user.name);

        alert("Login successful! Welcome to DressAura.");

        window.location.href = "index.html";

    } catch (error) {
        console.error("Login error:", error);
        alert("Unable to connect to the server.");
    }
});

}


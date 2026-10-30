/* =====================================================
   DRESSAURA - UPLOAD CLOTHES
===================================================== */

const imageUpload =
    document.getElementById("imageUpload");

const preview =
    document.getElementById("preview");

const uploadBox =
    document.getElementById("uploadBox");

const uploadContent =
    document.getElementById("uploadContent");

const saveBtn =
    document.getElementById("saveBtn");

const styleBtn =
    document.getElementById("styleBtn");

const message =
    document.getElementById("message");


let imageData = "";



/* =====================================================
   DISPLAY IMAGE
===================================================== */

function displayImage(data) {

    imageData = data;

    preview.src = data;

    preview.style.display = "block";

    if (uploadContent) {
        uploadContent.style.display = "none";
    }

}



/* =====================================================
   SELECT IMAGE FROM COMPUTER
===================================================== */

imageUpload.addEventListener(
    "change",
    function () {

        const file = this.files[0];

        if (!file) {
            return;
        }


        if (!file.type.startsWith("image/")) {

            message.textContent =
                "Please select an image file.";

            return;

        }


        const reader =
            new FileReader();


        reader.onload = function (event) {

            displayImage(
                event.target.result
            );

        };


        reader.readAsDataURL(file);

    }
);



/* =====================================================
   PASTE IMAGE - CTRL + V
===================================================== */

document.addEventListener(
    "paste",
    function (event) {

        const items =
            event.clipboardData.items;


        for (const item of items) {

            if (
                item.type.startsWith("image/")
            ) {

                const file =
                    item.getAsFile();


                const reader =
                    new FileReader();


                reader.onload =
                    function (event) {

                        displayImage(
                            event.target.result
                        );

                    };


                reader.readAsDataURL(file);

                break;

            }

        }

    }
);



/* =====================================================
   CATEGORY SELECTION
===================================================== */

const categoryButtons =
    document.querySelectorAll(
        ".category-btn"
    );


categoryButtons.forEach(button => {

    button.addEventListener(
        "click",
        function () {

            categoryButtons.forEach(btn => {

                btn.classList.remove(
                    "active"
                );

            });


            this.classList.add("active");

        }
    );

});



/* =====================================================
   ADD TO MY WARDROBE
===================================================== */

saveBtn.addEventListener(
    "click",
    async function () {

        message.textContent = "";


        /* -----------------------------------------
           CHECK LOGIN
        ----------------------------------------- */

        const userId =
            localStorage.getItem("userId");


        console.log(
            "Dressaura userId:",
            userId
        );


        if (!userId) {

            message.textContent =
                "Please login before adding clothes.";

            return;

        }



        /* -----------------------------------------
           CHECK IMAGE
        ----------------------------------------- */

        if (!imageData) {

            message.textContent =
                "Please upload an image first.";

            return;

        }



        /* -----------------------------------------
           CHECK CATEGORY
        ----------------------------------------- */

        const selectedCategory =
            document.querySelector(
                ".category-btn.active"
            );


        if (!selectedCategory) {

            message.textContent =
                "Please select a category.";

            return;

        }


        const category =
            selectedCategory.dataset.category;


        console.log(
            "Category:",
            category
        );



        /* -----------------------------------------
           DISABLE BUTTON
        ----------------------------------------- */

        saveBtn.disabled = true;

        saveBtn.textContent =
            "Saving...";



        try {

            const response =
                await fetch(
                    "http://localhost:5000/api/wardrobe",
                    {

                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({

                            userId:
                                userId,

                            image:
                                imageData,

                            category:
                                category

                        })

                    }
                );



            const data =
                await response.json();


            console.log(
                "Save response:",
                data
            );



            /* -----------------------------------------
               SERVER ERROR
            ----------------------------------------- */

            if (!response.ok) {

                message.textContent =
                    data.message ||
                    "Could not save clothing.";

                saveBtn.disabled = false;

                saveBtn.textContent =
                    "Add To My Wardrobe";

                return;

            }



            /* -----------------------------------------
               SUCCESS
            ----------------------------------------- */

            message.textContent =
                "✓ Added to your wardrobe!";


            saveBtn.textContent =
                "Added ✓";


            /*
             * Give the database a moment,
             * then open wardrobe.
             */

            setTimeout(
                function () {

                    window.location.href =
                        "wardrobe.html";

                },
                700
            );

        }


        catch (error) {

            console.error(
                "WARDROBE SAVE ERROR:",
                error
            );


            message.textContent =
                "Could not connect to Dressaura backend.";


            saveBtn.disabled = false;

            saveBtn.textContent =
                "Add To My Wardrobe";

        }

    }
);



/* =====================================================
   ASK DRESSAURA
===================================================== */

styleBtn.addEventListener(
    "click",
    function () {

        if (!imageData) {

            message.textContent =
                "Please upload an image first.";

            return;

        }


        const selectedCategory =
            document.querySelector(
                ".category-btn.active"
            );


        if (!selectedCategory) {

            message.textContent =
                "Please select a category.";

            return;

        }


        const category =
            selectedCategory.dataset.category;


        /* -----------------------------------------
           SAVE FOR OCCASION PAGE
        ----------------------------------------- */

        localStorage.setItem(
            "uploadedImage",
            imageData
        );


        localStorage.setItem(
            "category",
            category
        );


        window.location.href =
            "occasion.html";

    }
);
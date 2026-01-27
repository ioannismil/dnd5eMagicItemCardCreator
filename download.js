var file = '';
function generateCard() {
    document.getElementById("outputCard").innerHTML = '';
    document.getElementById("cardSave").innerHTML = '';
    document.getElementById("cardSave").style.display = "block"
    let inputWeaponName = document.getElementById("inputWeaponName").value
    let inputWeaponRarity = document.getElementById("inputWeaponRarity").value
    let inputWeaponText = document.getElementById("inputWeaponText").value
    let inputWeaponType = document.getElementById("inputWeaponType").value

    // Generate the back card (always)
    cardGenerator()

    // Generate the front card with image (only if image is uploaded)
    if (document.getElementById("uploadImage").value != '') {
        cardGeneratorFront(file)
    }

    // Update all weapon name elements (handles both cards if image is present)
    let weaponNames = document.querySelectorAll("#weaponName")
    weaponNames.forEach(element => {
        element.innerHTML = inputWeaponName
    })

    // Update weapon rarity (only in back card)
    let weaponRarity = document.getElementById("weaponRarity")
    if (weaponRarity) {
        weaponRarity.innerHTML = inputWeaponRarity
    }

    // Update weapon text (only in back card) - preserve line breaks
    let weaponText = document.getElementById("weaponText")
    if (weaponText) {
        weaponText.innerHTML = inputWeaponText.replace(/\n/g, '<br>')
    }

    // Update weapon type (only in back card)
    let weaponType = document.getElementById("weaponType")
    if (weaponType) {
        weaponType.innerHTML = inputWeaponType
    }

    // Update front card footer (only if it exists)
    let frontFooter = document.getElementsByClassName("weaponNameText")
    for (var i = 0; i < frontFooter.length; i++) {
        frontFooter[i].innerHTML = inputWeaponName;
    }

    // Render the cards to canvas after DOM updates
    setTimeout(() => {
        html2canvas(document.querySelector("#cardSave")).then(canvas => {
            document.getElementById("outputCard").appendChild(canvas)
            canvas.setAttribute('id', inputWeaponName || 'card');

            // Hide the cardSave after rendering
            document.getElementById("cardSave").style.display = "none"
        });

        document.getElementById("saveCard").style.display = "block"
        document.getElementById("previewImg").style.display = "block"
    }, 100);

}



function saveCard() {
    let weaponName = document.getElementById("weaponName").innerHTML
    var dataURL = document.getElementById(weaponName).toDataURL("image/jpeg")
    downloadImage(dataURL, weaponName + '.jpeg');
}


function downloadImage(data, filename = weaponName.innerHTML + '.jpeg') {
    var a = document.createElement('a');
    a.href = data;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
}
function uploadImage() {
    const input = document.getElementById("uploadImage")

    if (input.files) {
        file = input.files
    }
}

function cardGenerator() {
    var divToSet = document.getElementById("cardSave");
    var cardElement = document.createElement("div");
    var frontDiv = document.createElement("div");
    var cardBody = document.createElement("div")
    var weaponCardName = document.createElement("h3");
    var weaponBodyList = document.createElement("ul");
    var weaponBodyListItem = document.createElement("li");
    var weaponBodyListBr = document.createElement("br");
    var weaponCardTextP = document.createElement("p");
    var weaponCardTypeB = document.createElement("b");
    cardElement.setAttribute("class", "card card-left cardBlock class-1 select");
    cardElement.setAttribute("id", "spellCard")
    frontDiv.setAttribute("class", "front");
    cardBody.setAttribute("class", "body")
    weaponCardName.setAttribute("class", "srname")
    weaponCardName.setAttribute("id", "weaponName")
    weaponCardName.innerHTML = "Weapon Name"
    weaponBodyList.setAttribute("class", "status lined")
    weaponBodyListItem.setAttribute("id", "weaponRarity")
    weaponBodyListItem.innerHTML = "Weapon Rarity"
    weaponBodyListBr.setAttribute("clear", "all")
    weaponCardTextP.setAttribute("id", "weaponText")
    weaponCardTextP.setAttribute("class", "text")
    weaponCardTextP.innerHTML = "Weapon Text Description"
    weaponCardTypeB.setAttribute("class", "srclass")
    weaponCardTypeB.setAttribute("id", "weaponType")
    weaponCardTypeB.innerHTML = "Weapon Type"
    divToSet.appendChild(cardElement)
    cardElement.appendChild(frontDiv)
    frontDiv.appendChild(cardBody)
    cardBody.appendChild(weaponCardName)
    cardBody.appendChild(weaponBodyList)
    weaponBodyList.appendChild(weaponBodyListItem)
    weaponBodyList.appendChild(weaponBodyListBr)
    cardBody.appendChild(weaponCardTextP)
    frontDiv.appendChild(weaponCardTypeB)
}
function cardGeneratorFront(file) {
    var divToSet = document.getElementById("cardSave");
    var cardElement = document.createElement("div");
    var frontDiv = document.createElement("div");
    var cardBody = document.createElement("div")
    var cardImage = document.createElement("img")
    var weaponCardTextP = document.createElement("p");
    cardElement.setAttribute("class", "card card-left cardBlock class-1 select");
    cardElement.setAttribute("id", "spellCardA")
    frontDiv.setAttribute("class", "front");
    cardBody.setAttribute("class", "bodyImage")
    weaponCardTextP.setAttribute("id", "weaponName")
    weaponCardTextP.setAttribute("class", "weaponNameText")
    cardImage.setAttribute("class", "itemImage")
    cardImage.setAttribute("src", `${URL.createObjectURL(file[0])}`)
    cardImage.setAttribute("alt", "Your Item")
    divToSet.appendChild(cardElement)
    cardElement.appendChild(frontDiv)
    frontDiv.appendChild(cardBody)
    cardBody.appendChild(cardImage)
    cardBody.appendChild(weaponCardTextP)
}

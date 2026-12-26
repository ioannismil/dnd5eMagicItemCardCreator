const $ = (id) => document.getElementById(id);
const CARD = { width: 240, height: 336 };
const EXPORT_SCALE = 3;      // 288 dots per inch at 2.5 x 3.5 in, on every device
const LINE = 11;             // height of a description line on the card, in px
const picture = { name: "", src: "" };

/* ===== Filling in the card ===== */

// Simple formatting (<b>, <i>, <u>) works in every field; anything else is shown as typed.
function toCardHtml(text) {
    const safe = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return safe.replace(/&lt;(\/?)(b|i|u|em|strong|br)\s*\/?&gt;/gi, "<$1$2>").replace(/\n/g, "<br>");
}

function updateCard() {
    document.querySelectorAll("[data-from]").forEach((el) => {
        const value = $(el.dataset.from).value.trim();
        el.innerHTML = toCardHtml(value || el.dataset.ghost);
        el.classList.toggle("ghost", !value);
    });
    fitPicture();
    checkFit();
}

function checkFit() {
    const text = document.querySelector(".card-text");
    const over = text.offsetTop + text.offsetHeight - text.parentElement.clientHeight;
    const lines = Math.ceil((over - 4) / LINE);          // 4 px of that is only padding
    const note = $("fitNote");
    const message = lines > 0 ? `Too long for the card: the last ${lines === 1 ? "line is" : `${lines} lines are`} cut off.` : "";
    if (note.textContent !== message) note.textContent = message;
    note.classList.toggle("warn", lines > 0);
}

/* ===== Picture ===== */

// Sized here rather than with object-fit, which html2canvas ignores (it would stretch the picture).
function fitPicture() {
    const img = $("cardImage");
    if (!img.naturalWidth || $("pictureCard").hidden) return;
    const box = img.parentElement;
    const scale = Math.min((box.clientWidth - 28) / img.naturalWidth, (box.clientHeight - 20) / img.naturalHeight);
    img.style.width = `${img.naturalWidth * scale}px`;
    img.style.height = `${img.naturalHeight * scale}px`;
}

function showPicture() {
    const on = Boolean(picture.src);
    $("pictureCard").hidden = !on;
    $("emptySlot").hidden = on;
    $("thumb").hidden = !on;
    $("dropIcon").toggleAttribute("hidden", on);
    $("removeImage").hidden = !on;
    $("pictureText").textContent = on ? picture.name : "Choose a JPG or PNG, or drop it here";
    updateCard();
}

function readFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

async function usePicture(file) {
    if (!file) return;
    $("pictureNote").textContent = "";
    try {
        if (!/^image\/(jpeg|png)$/.test(file.type)) throw new Error("type");
        const src = await readFile(file);
        const test = new Image();
        test.src = src;
        await test.decode();                             // a broken file stops here and the old picture stays
        $("cardImage").src = $("thumb").src = src;
        await $("cardImage").decode();
        Object.assign(picture, { name: file.name, src });
        showPicture();
    } catch {
        $("pictureNote").textContent = `Couldn't open ${file.name}. Use a JPG or PNG picture.`;
    }
    $("uploadImage").value = "";                         // so the same file can be chosen again
}

function removePicture() {
    Object.assign(picture, { name: "", src: "" });
    $("cardImage").removeAttribute("src");
    $("thumb").removeAttribute("src");
    showPicture();
    $("uploadImage").focus();
}

/* ===== Download ===== */

async function saveCard() {
    const button = $("saveCard");
    if (button.getAttribute("aria-disabled") === "true") return;
    button.setAttribute("aria-disabled", "true");
    button.textContent = "Making the card…";
    $("saveNote").textContent = "";
    const press = document.createElement("div");
    press.className = "press";
    try {
        await document.fonts.ready;
        for (const id of picture.src ? ["textCard", "pictureCard"] : ["textCard"]) {
            const copy = $(id).cloneNode(true);
            copy.querySelectorAll(".ghost").forEach((el) => { el.textContent = ""; });
            press.append(copy);
        }
        document.body.append(press);
        await Promise.all([...press.querySelectorAll("img")].map((img) => img.decode()));
        const canvas = await html2canvas(press, { scale: EXPORT_SCALE, backgroundColor: "#ffffff", logging: false });
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.95));
        if (!blob) throw new Error("no picture");
        const link = document.createElement("a");
        const name = $("inputWeaponName").value.replace(/<[^>]*>/g, "").replace(/[\\/:*?"<>|]/g, "").trim() || "card";
        link.href = URL.createObjectURL(blob);
        link.download = `${name}.jpeg`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
        $("saveNote").textContent = `Saved as ${link.download}`;
    } catch (error) {
        console.error(error);
        $("saveNote").textContent = "The card couldn't be made. Try again, or use a smaller picture.";
    } finally {
        press.remove();
        button.textContent = "Download card";
        button.removeAttribute("aria-disabled");
    }
}

/* ===== Layout: the cards fill the table ===== */

function sizeCards() {
    const table = document.querySelector(".table");
    const style = getComputedStyle(table);
    const width = $("spread").clientWidth;
    const sideBySide = width >= 520;
    const byWidth = sideBySide ? (width - 40 - 20) / 2 / CARD.width : (width - 20) / CARD.width;
    let scale = Math.min(byWidth, sideBySide ? 2 : 1.4);
    if (matchMedia("(min-width: 960px)").matches) {
        const room = table.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) - 130;
        scale = Math.min(scale, room / CARD.height);
    }
    $("spread").style.setProperty("--scale", Math.max(0.6, scale).toFixed(3));
}

$("cardForm").addEventListener("input", (e) => { if (e.target.id !== "uploadImage") { $("saveNote").textContent = ""; updateCard(); } });
$("cardForm").addEventListener("submit", (e) => e.preventDefault());
$("uploadImage").addEventListener("change", (e) => usePicture(e.target.files[0]));
$("removeImage").addEventListener("click", removePicture);
$("saveCard").addEventListener("click", saveCard);

// A picture can be dropped on the box or on the empty side of the card.
for (const zone of [$("drop"), $("pictureSlot")]) {
    zone.addEventListener("dragover", (e) => { e.preventDefault(); $("drop").classList.add("over"); });
    zone.addEventListener("dragleave", () => $("drop").classList.remove("over"));
    zone.addEventListener("drop", (e) => { e.preventDefault(); $("drop").classList.remove("over"); usePicture(e.dataTransfer.files[0]); });
}

new ResizeObserver(sizeCards).observe(document.querySelector(".table"));
document.fonts.ready.then(updateCard);                   // the fit depends on the card's own font
sizeCards();
updateCard();

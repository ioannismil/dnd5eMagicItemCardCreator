
function textAreaLimiter(textAreaId,charLimit){
document.addEventListener('DOMContentLoaded', function () {
let textArea = document.getElementById(textAreaId);
const charCountDisplay = document.getElementById('charCount');
textArea.addEventListener('input', function() {
    // Get the text from the textarea
    const text = textArea.value;
    if (text.length > charLimit) {
                    // Trim the text to the first 350 characters
                    textArea.value = text.substring(0, charLimit-1);
                }
    // Update the character count display
    charCountDisplay.textContent = text.length;
    
  });
});
}r
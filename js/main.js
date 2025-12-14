const messages = document.getElementById('messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

function addMessage(text, type) {
    const msg = document.createElement('div');
    msg.className = `message ${type}`;
    msg.innerHTML = text.replace(/\n/g, '<br>');
    messages.appendChild(msg);
    messages.scrollTop = messages.scrollHeight;
}

function handleSend() {
    const text = userInput.value.trim();
    if (text === "") return;

    addMessage(text, 'user');
    const botReply = getBotResponse(text); // dari chatbot.js
    setTimeout(() => addMessage(botReply, 'bot'), 500);

    userInput.value = "";
}

sendBtn.addEventListener('click', handleSend);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
});
// Contoh placeholder untuk upgrade ke AI
let model;

async function loadModel() {
    model = await use.load(); // Universal Sentence Encoder
    console.log("Model AI siap!");
}

// Nanti bisa ganti getBotResponse dengan prediksi AI
// window.getBotResponse = async function(userText) { ... }
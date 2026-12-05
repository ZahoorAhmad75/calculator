// ============================================================
// Calculator ka logic
// ============================================================

// --- 1. HTML ke elements pakadna ---
const input = document.getElementById('inputBox');        // upar wali screen
const buttons = document.querySelectorAll('button');      // saare buttons

// --- 2. Calculator ki yaaddasht (variables) ---
let expression = "";       // screen par jo likha hai, jaise "3+4"
let resultShown = false;   // true = abhi "=" dabaya hai aur jawab screen par hai
let hasError = false;      // true = screen par "Error" dikh raha hai

const operators = ['+', '-', '*', '/', '%'];

// --- 3. Chhote madadgar functions ---

// Kya ye character ek operator hai?
function isOperator(char) {
    return operators.includes(char);
}

// Screen ko expression ke mutabiq update karna
function updateScreen() {
    input.value = expression;
}

// Screen par likhe hue aakhri number ko dena (aakhri operator ke baad wala hissa)
// Jaise "12+345" -> "345"
function getLastNumber() {
    const parts = expression.split(/[+\-*/%]/);
    return parts[parts.length - 1];
}

// --- 4. Number ya "." dabane par ---
function addNumber(value) {
    // Agar jawab screen par hai aur ab naya number dabaya, to nayi calculation shuru
    if (resultShown) {
        expression = "";
        resultShown = false;
    }

    const last = getLastNumber();

    if (value === '.') {
        if (last.includes('.')) return;          // ek number mein do "." nahi ho sakte
        if (last === "") value = "0.";           // "." se shuru ho to "0." bana do
    }
    else if (last === "0") {
        // "0" ke baad doosra number aaye to extra 0 hata do (jaise 05 -> 5)
        if (value === '0' || value === '00') return;
        expression = expression.slice(0, -1);
    }
    else if (value === '00' && last === "") {
        value = "0";                             // shuru mein "00" ki jagah sirf "0"
    }

    expression += value;
}

// --- 5. Operator (+ - * / %) dabane par ---
function addOperator(value) {
    // Agar jawab screen par tha, to usi jawab ke aage operator lagega
    // (expression mein jawab pehle se maujood hai, bas resultShown band kar do)
    resultShown = false;

    // Khali screen par sirf minus (negative number) allowed hai
    if (expression === "") {
        if (value === '-') expression = "-";
        return;
    }

    // Sirf "-" likha ho to koi operator nahi lagega
    if (expression === "-") return;

    // Agar aakhri character pehle se operator hai to usko naye operator se badal do
    // (jaise "5+" ke baad "*" dabaya to "5*" ban jaye)
    const lastChar = expression[expression.length - 1];
    if (isOperator(lastChar)) {
        expression = expression.slice(0, -1) + value;
    } else {
        expression += value;
    }
}

// --- 6. "=" dabane par hisaab karna ---
function calculate() {
    if (expression === "") return;

    // Aakhir mein operator ho (jaise "5+") to usko hata do
    if (isOperator(expression[expression.length - 1])) {
        expression = expression.slice(0, -1);
    }
    if (expression === "") return;

    try {
        let result = eval(expression);           // hisaab karta hai

        // 5/0 jaise case mein jawab Infinity aata hai, usko error maanein
        if (!isFinite(result)) throw new Error("Invalid result");

        // 0.1 + 0.2 = 0.30000000000000004 jaise lambe jawab ko saaf karna
        result = parseFloat(result.toPrecision(12));

        expression = String(result);
        resultShown = true;
    } catch (error) {
        expression = "Error";
        hasError = true;
        resultShown = false;
    }
}

// --- 7. DEL dabane par: aakhri character mita do ---
function deleteLast() {
    resultShown = false;
    expression = expression.slice(0, -1);
}

// --- 8. AC dabane par: sab saaf ---
function clearAll() {
    expression = "";
    resultShown = false;
    hasError = false;
}

// --- 9. Har button par click sunna ---
buttons.forEach(button => {
    button.addEventListener('click', () => {
        const value = button.textContent.trim();

        // Pichli baar "Error" aaya tha to pehle usko saaf karo
        if (hasError) {
            clearAll();
        }

        if (value === '=') {
            calculate();
        }
        else if (value === 'AC') {
            clearAll();
        }
        else if (value === 'DEL') {
            deleteLast();
        }
        else if (isOperator(value)) {
            addOperator(value);
        }
        else {
            addNumber(value);   // 0-9, 00 aur "."
        }

        updateScreen();
    });
});

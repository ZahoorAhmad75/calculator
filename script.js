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

    // NEW CHANGE: "%" ke baad seedha number aaye (jaise 10%5) to usko 10% x 5 samjho
    if (expression[expression.length - 1] === '%') {
        expression += '*';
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

    const lastChar = expression[expression.length - 1];

    // NEW CHANGE: "%" ab percent hai (modulus nahi).
    // "%" sirf number ke baad lag sakta hai (jaise 50%), operator ke baad nahi
    if (value === '%') {
        if (isOperator(lastChar)) return;
        expression += value;
        return;
    }

    // "%" ke baad koi bhi operator seedha lag jaye (jaise 10%+5), replace na ho
    if (lastChar === '%') {
        expression += value;
        return;
    }

    // Agar aakhri character pehle se operator hai to usko naye operator se badal do
    // (jaise "5+" ke baad "*" dabaya to "5*" ban jaye)
    if (isOperator(lastChar)) {
        expression = expression.slice(0, -1) + value;
    } else {
        expression += value;
    }
}

// NEW CHANGE: percent ko normal calculator ki tarah hisaab me badalna
//  - 50%        -> 0.5
//  - 200*10%    -> 200*(10/100) = 20
//  - 200+10%    -> 200 + (200 ka 10%) = 220
//  - 200-10%    -> 200 - (200 ka 10%) = 180
function convertPercent(expr) {
    const generic = (t) => t.replace(/(\d*\.?\d+)%/g, "($1/100)");

    // "+ number%" ya "- number%" jahan bhi ho (pehli baar se shuru karke), number us se
    // pehle wale hisaab ka percent hota hai
    const re = /^(.*?[^+\-*\/%])([+\-])(\d*\.?\d+)%(.*)$/;
    let m;
    while ((m = expr.match(re))) {
        const base = generic(m[1]);          // pehle ka hissa (usme "%" ho to wo bhi badal do)
        expr = "((" + base + ")" + m[2] + "((" + base + ")*" + m[3] + "/100))" + m[4];
    }

    // Baqi sab jagah "number%" ko "(number/100)" bana do
    return generic(expr);
}

// --- 6. "=" dabane par hisaab karna ---
function calculate() {
    if (expression === "") return;

    // Aakhir mein operator ho (jaise "5+") to usko hata do
    // ("%" ko nahi hatate, kyunke wo percent hai: jaise "50%")
    const endChar = expression[expression.length - 1];
    if (isOperator(endChar) && endChar !== '%') {
        expression = expression.slice(0, -1);
    }
    if (expression === "") return;

    try {
        let result = eval(convertPercent(expression));   // percent badal kar hisaab karta hai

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
// NEW CHANGE: agar "=" ke baad jawab screen par hai (resultShown = true)
// to DEL poora jawab saaf kar de, sirf ek digit na hataye.
function deleteLast() {
    if (resultShown) {
        expression = "";          // poora jawab saaf
        resultShown = false;
        return;
    }
    expression = expression.slice(0, -1);   // warna pehle ki tarah aakhri character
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

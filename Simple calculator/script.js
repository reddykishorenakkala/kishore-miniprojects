const display = document.getElementById('display');
const historyList = document.getElementById('history-list');

function append(value) {
    display.value += value;
}

function clearDisplay() {
    display.value = "";
}

function backspace() {
    display.value = display.value.slice(0, -1);
}

function calculate() {
    try {
        let expression = display.value;
        if (!expression) return;

        // 1. Auto-close parentheses
        const openBrackets = (expression.match(/\(/g) || []).length;
        const closeBrackets = (expression.match(/\)/g) || []).length;
        for (let i = 0; i < openBrackets - closeBrackets; i++) {
            expression += ')';
        }

        // 2. Perform Calculation
        let result = eval(expression);
        
        // Format result (8 decimal places max)
        if (!Number.isInteger(result)) {
            result = result.toFixed(8).replace(/\.?0+$/, "");
        }

        // 3. Update History
        addToHistory(expression, result);
        
        // 4. Update Display
        display.value = result;

    } catch (error) {
        display.value = "Error";
        setTimeout(clearDisplay, 1500);
    }
}

function addToHistory(expr, res) {
    if (historyList.querySelector('.empty-msg')) {
        historyList.innerHTML = '';
    }

    const li = document.createElement('li');
    li.className = 'history-item';
    li.innerHTML = `<div>${expr} =</div><strong>${res}</strong>`;
    
    // Clicking history item restores the result
    li.onclick = () => { display.value = res; };

    historyList.prepend(li);
}

function clearHistory() {
    historyList.innerHTML = '<li class="empty-msg">No calculations yet</li>';
}
const ERROR_DIV_ZERO = 'Error: No se puede dividir entre 0';

class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement, historyListElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.historyListElement = historyListElement;
        this.history = [];
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
    }

    delete() {
        if (this.currentOperand === ERROR_DIV_ZERO) {
            this.clear();
            return;
        }
        
        let currentString = this.currentOperand.toString();
        // Don't delete if it's just a single character '0'
        if (currentString.length === 1 || (currentString.length === 2 && currentString.startsWith('-'))) {
             this.currentOperand = '0';
             return;
        }

        this.currentOperand = currentString.slice(0, -1);
    }

    appendNumber(number) {
        if (this.currentOperand === ERROR_DIV_ZERO) {
            this.clear();
        }

        // Prevent multiple decimals
        if (number === '.' && this.currentOperand.toString().includes('.')) return;
        
        // Remove initial '0' before typing numbers, unless it's a '0.'
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
            return;
        }
        
        this.currentOperand = this.currentOperand.toString() + number.toString();
    }

    chooseOperation(operation) {
        if (this.currentOperand === ERROR_DIV_ZERO) return;
        if (this.currentOperand === '' && this.previousOperand === '') return;
        
        // If changing operation without numbers
        if (this.currentOperand === '') {
            this.operation = operation;
            return;
        }

        if (this.previousOperand !== '') {
            this.compute();
        }
        
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        // Return if not enough info to calculate
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '*':
                computation = prev * current;
                break;
            case '/':
            case '÷':
                if (current === 0) {
                    computation = ERROR_DIV_ZERO;
                } else {
                    computation = prev / current;
                }
                break;
            default:
                return;
        }
        
        // Format operation for History
        const prevStr = this.getDisplayNumber(this.previousOperand);
        const currStr = this.getDisplayNumber(this.currentOperand);
        let displayOp = this.operation;
        if(displayOp === '*') displayOp = '×';
        if(displayOp === '/') displayOp = '÷';
        const expressionForHistory = `${prevStr} ${displayOp} ${currStr}`;

        // Round to avoid JS floating point errors (e.g. 0.1 + 0.2)
        if (typeof computation === 'number') {
            computation = Math.round(computation * 10000000000) / 10000000000;
            this.currentOperand = computation.toString();
        } else {
            this.currentOperand = computation; // For 'Error'
        }
        
        // Add to history if not dividing by zero
        if (this.currentOperand !== ERROR_DIV_ZERO) {
            this.addHistory(expressionForHistory, this.getDisplayNumber(this.currentOperand));
        }
        
        this.operation = undefined;
        this.previousOperand = '';
    }

    addHistory(expression, result) {
        this.history.unshift({ expression, result });
        if (this.history.length > 10) {
            this.history.pop();
        }
        this.updateHistoryDisplay();
    }

    clearHistory() {
        this.history = [];
        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        this.historyListElement.innerHTML = '';
        this.history.forEach(item => {
            const li = document.createElement('li');
            li.classList.add('history-item');
            li.innerHTML = `<span class="history-expr">${item.expression} =</span> <span class="history-result">${item.result}</span>`;
            this.historyListElement.appendChild(li);
        });
    }

    getDisplayNumber(number) {
        if (number === ERROR_DIV_ZERO) return number;
        // Avoid blank space when deleting everything
        if (number === '' || number === undefined) return '';

        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        
        let integerDisplay;
        
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            // Add comma separators for large integers
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        
        // Reassemble with decimal portion
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        if (this.currentOperand === ERROR_DIV_ZERO) {
            this.currentOperandTextElement.classList.add('error-text');
        } else {
            this.currentOperandTextElement.classList.remove('error-text');
        }

        if (this.currentOperand === '') {
             // Leave it temporarily blank when an operator was just pressed
             // except visually we might want to still indicate something 
             this.currentOperandTextElement.innerText = '0';
             if (this.previousOperand !== '') {
                 this.currentOperandTextElement.innerText = '';
             }
        } else {
             this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
        }

        if (this.operation != null) {
            // Replace internal operators with pleasing UI operators if needed
            let displayOp = this.operation;
            if(displayOp === '*') displayOp = '×';
            if(displayOp === '/') displayOp = '÷';

            this.previousOperandTextElement.innerText = 
                `${this.getDisplayNumber(this.previousOperand)} ${displayOp}`;
        } else {
            this.previousOperandTextElement.innerText = '';
        }
    }
}

// Map HTML Elements
const numberButtons = document.querySelectorAll('.btn-number');
const operationButtons = document.querySelectorAll('.btn-operator');
const equalsButton = document.querySelector('.btn-equals');
const deleteButton = document.querySelector('.btn-delete');
const clearButton = document.querySelector('.btn-clear');
const previousOperandTextElement = document.querySelector('.previous-operand');
const currentOperandTextElement = document.querySelector('.current-operand');
const historyListElement = document.getElementById('history-list');
const clearHistoryButton = document.getElementById('clear-history');

const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement, historyListElement);

// Event Listeners for HTML UI Elements
numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.innerText);
        calculator.updateDisplay();
    });
});

operationButtons.forEach(button => {
    button.addEventListener('click', () => {
        let op = button.innerText;
        calculator.chooseOperation(op);
        calculator.updateDisplay();
    });
});

equalsButton.addEventListener('click', () => {
    calculator.compute();
    calculator.updateDisplay();
});

clearButton.addEventListener('click', () => {
    calculator.clear();
    calculator.updateDisplay();
});

deleteButton.addEventListener('click', () => {
    calculator.delete();
    calculator.updateDisplay();
});

clearHistoryButton.addEventListener('click', () => {
    calculator.clearHistory();
});

// Full Keyboard Support for a seamless web experience
document.addEventListener('keydown', e => {
    // Numbers and Decimals
    if ((e.key >= 0 && e.key <= 9) || e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    }
    // Equals / Enter
    if (e.key === '=' || e.key === 'Enter') {
        e.preventDefault(); // In case enter is triggering a button focus
        calculator.compute();
        calculator.updateDisplay();
    }
    // Delete/Backspace
    if (e.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
    }
    // Clear
    if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
    }
    // Operations
    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        calculator.chooseOperation(e.key);
        calculator.updateDisplay();
    }
});

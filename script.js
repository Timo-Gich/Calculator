/* ============================================
   PREMIUM CALCULATOR — Core Logic
   ============================================ */

class Calculator {
    constructor() {
        // DOM elements
        this.resultEl = document.getElementById('result');
        this.expressionEl = document.getElementById('expression');
        this.themeToggle = document.getElementById('themeToggle');
        this.keys = document.querySelectorAll('.key');

        // State
        this.currentValue = '0';
        this.previousValue = '';
        this.operation = null;
        this.shouldReset = false;
        this.equalsPressed = false;
        this.history = [];

        // Initialize
        this.bindEvents();
        this.loadTheme();
        this.updateDisplay();
    }

    // ---------- Event Binding ----------
    bindEvents() {
        // Keyboard support
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Button clicks
        this.keys.forEach((key) => {
            key.addEventListener('click', () => {
                const value = key.dataset.value;
                this.handleInput(value);
                this.animateKey(key);
            });
        });
    }

    // ---------- Input Handler ----------
    handleInput(value) {
        switch (value) {
            case 'clear':
                this.clear();
                break;
            case 'sign':
                this.toggleSign();
                break;
            case 'percent':
                this.percent();
                break;
            case 'divide':
            case 'multiply':
            case 'subtract':
            case 'add':
                this.setOperation(value);
                break;
            case 'equals':
                this.calculate();
                break;
            case 'decimal':
                this.addDecimal();
                break;
            default:
                this.appendNumber(value);
        }

        this.updateDisplay();
    }

    // ---------- Number Input ----------
    appendNumber(num) {
        if (this.equalsPressed) {
            this.currentValue = '0';
            this.previousValue = '';
            this.operation = null;
            this.equalsPressed = false;
        }

        if (this.shouldReset) {
            this.currentValue = '0';
            this.shouldReset = false;
        }

        if (this.currentValue === '0' && num !== '0') {
            this.currentValue = num;
        } else if (this.currentValue === '0' && num === '0') {
            // prevent leading zeros
            return;
        } else {
            // Limit input length
            if (this.currentValue.replace('-', '').replace('.', '').length >= 15) return;
            this.currentValue += num;
        }
    }

    // ---------- Decimal ----------
    addDecimal() {
        if (this.shouldReset || this.equalsPressed) {
            this.currentValue = '0.';
            this.shouldReset = false;
            this.equalsPressed = false;
            this.previousValue = '';
            this.operation = null;
            return;
        }

        if (!this.currentValue.includes('.')) {
            this.currentValue += '.';
        }
    }

    // ---------- Sign Toggle ----------
    toggleSign() {
        if (this.currentValue === '0') return;
        this.currentValue = this.currentValue.startsWith('-') ?
            this.currentValue.slice(1) :
            '-' + this.currentValue;
    }

    // ---------- Percent ----------
    percent() {
        const num = parseFloat(this.currentValue);
        if (isNaN(num)) return;
        this.currentValue = String(num / 100);
    }

    // ---------- Clear ----------
    clear() {
        this.currentValue = '0';
        this.previousValue = '';
        this.operation = null;
        this.shouldReset = false;
        this.equalsPressed = false;
    }

    // ---------- Operation ----------
    setOperation(op) {
        if (this.operation && !this.shouldReset) {
            this.calculate(true);
        }

        this.previousValue = this.currentValue;
        this.operation = op;
        this.shouldReset = true;
        this.equalsPressed = false;
    }

    // ---------- Calculation ----------
    calculate(chaining = false) {
        if (this.operation === null) {
            this.equalsPressed = true;
            return;
        }

        const prev = parseFloat(this.previousValue);
        const curr = parseFloat(this.currentValue);

        if (isNaN(prev) || isNaN(curr)) return;

        let result;

        switch (this.operation) {
            case 'add':
                result = prev + curr;
                break;
            case 'subtract':
                result = prev - curr;
                break;
            case 'multiply':
                result = prev * curr;
                break;
            case 'divide':
                if (curr === 0) {
                    this.showError('Cannot divide by zero');
                    return;
                }
                result = prev / curr;
                break;
            default:
                return;
        }

        // Handle floating point precision
        result = parseFloat(result.toPrecision(12));

        // Check for overflow
        if (!isFinite(result)) {
            this.showError('Overflow');
            return;
        }

        if (chaining) {
            this.currentValue = String(result);
        } else {
            this.currentValue = String(result);
            this.previousValue = '';
            this.operation = null;
            this.equalsPressed = true;
        }
    }

    // ---------- Error Display ----------
    showError(msg) {
        this.currentValue = msg;
        this.previousValue = '';
        this.operation = null;
        this.shouldReset = true;
        this.equalsPressed = false;
        this.updateDisplay();
    }

    // ---------- Display Update ----------
    updateDisplay() {
        // Format for display
        let displayValue = this.currentValue;

        // If it's a number, format with commas
        if (!isNaN(parseFloat(displayValue)) && isFinite(parseFloat(displayValue))) {
            const parts = displayValue.split('.');
            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
            displayValue = parts.join('.');
        }

        this.resultEl.textContent = displayValue;

        // Update expression display
        if (this.operation && this.previousValue) {
            const opSymbol = this.getOpSymbol(this.operation);
            const formattedPrev = this.formatNumber(this.previousValue);
            this.expressionEl.textContent = `${formattedPrev} ${opSymbol}`;
        } else {
            this.expressionEl.textContent = '';
        }

        // Adjust font size based on length
        const len = displayValue.length;
        this.resultEl.classList.remove('small', 'xsmall');
        if (len > 12) {
            this.resultEl.classList.add('xsmall');
        } else if (len > 8) {
            this.resultEl.classList.add('small');
        }
    }

    // ---------- Helpers ----------
    getOpSymbol(op) {
        const symbols = {
            add: '+',
            subtract: '−',
            multiply: '×',
            divide: '÷',
        };
        return symbols[op] || '';
    }

    formatNumber(num) {
        if (isNaN(parseFloat(num)) || !isFinite(parseFloat(num))) return num;
        const parts = num.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts.join('.');
    }

    animateKey(key) {
        key.classList.remove('key-press');
        // Force reflow
        void key.offsetWidth;
        key.classList.add('key-press');
        setTimeout(() => key.classList.remove('key-press'), 200);
    }

    // ---------- Theme ----------
    toggleTheme() {
        document.body.classList.toggle('light-theme');
        localStorage.setItem('calc-theme', document.body.classList.contains('light-theme') ? 'light' : 'dark');
    }

    loadTheme() {
        const saved = localStorage.getItem('calc-theme');
        if (saved === 'light') {
            document.body.classList.add('light-theme');
        }
    }

    // ---------- Keyboard Support ----------
    handleKeyboard(e) {
        const key = e.key;

        if (key >= '0' && key <= '9') {
            e.preventDefault();
            this.handleInput(key);
            this.highlightKey(`[data-value="${key}"]`);
            return;
        }

        switch (key) {
            case '.':
                e.preventDefault();
                this.handleInput('decimal');
                this.highlightKey('[data-value="decimal"]');
                break;
            case 'Enter':
            case '=':
                e.preventDefault();
                this.handleInput('equals');
                this.highlightKey('[data-value="equals"]');
                break;
            case 'Backspace':
                e.preventDefault();
                this.backspace();
                break;
            case 'Escape':
            case 'Delete':
                e.preventDefault();
                this.handleInput('clear');
                this.highlightKey('[data-value="clear"]');
                break;
            case '%':
                e.preventDefault();
                this.handleInput('percent');
                this.highlightKey('[data-value="percent"]');
                break;
            case '/':
                e.preventDefault();
                this.handleInput('divide');
                this.highlightKey('[data-value="divide"]');
                break;
            case '*':
                e.preventDefault();
                this.handleInput('multiply');
                this.highlightKey('[data-value="multiply"]');
                break;
            case '-':
                e.preventDefault();
                this.handleInput('subtract');
                this.highlightKey('[data-value="subtract"]');
                break;
            case '+':
                e.preventDefault();
                this.handleInput('add');
                this.highlightKey('[data-value="add"]');
                break;
        }
    }

    backspace() {
        if (this.equalsPressed || this.shouldReset || this.currentValue === '0') return;
        this.currentValue = this.currentValue.slice(0, -1);
        if (this.currentValue === '' || this.currentValue === '-') {
            this.currentValue = '0';
        }
        this.updateDisplay();
    }

    highlightKey(selector) {
        const key = document.querySelector(selector);
        if (key) {
            this.animateKey(key);
        }
    }
}

// ---------- Initialize ----------
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});
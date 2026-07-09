document.addEventListener('DOMContentLoaded', () => {
    const inputTextArea = document.getElementById('input-numbers');
    const outputTextArea = document.getElementById('output-numbers');
    const cleanBtn = document.getElementById('clean-btn');
    const copyBtn = document.getElementById('copy-btn');
    const inputCount = document.getElementById('input-count');
    const outputCount = document.getElementById('output-count');

    // Update input count on typing
    inputTextArea.addEventListener('input', () => {
        const text = inputTextArea.value.trim();
        if (!text) {
            inputCount.textContent = '0 numbers';
            return;
        }
        const lines = text.split(/[\n,]+/).filter(line => line.trim().length > 0);
        inputCount.textContent = `${lines.length} number${lines.length !== 1 ? 's' : ''}`;
    });

    // Clean and deduplicate logic
    cleanBtn.addEventListener('click', () => {
        const text = inputTextArea.value.trim();
        if (!text) return;

        // Split by newline or comma
        const rawItems = text.split(/[\n,]+/);
        
        const cleanedNumbers = rawItems.map(item => {
            // Remove all non-digit characters
            let digits = item.replace(/\D/g, '');
            
            // Normalize Bangladesh numbers: remove leading 88 or 880
            if (digits.startsWith('880')) {
                digits = digits.substring(2); // e.g. 8801... -> 01..., 88096... -> 096...
            } else if (digits.startsWith('88')) {
                digits = '0' + digits.substring(2); // e.g. 881... -> 01...
            } else if (digits.startsWith('80')) {
                digits = '0' + digits.substring(1); // e.g. 801... -> 01...
            }
            
            return digits;
        }).filter(num => {
            const numberType = document.getElementById('number-type').value;
            if (num.length !== 11) return false;
            
            if (numberType === 'mobile-only') {
                return num.startsWith('01');
            } else {
                return num.startsWith('0'); // allows 096 etc.
            }
        });

        // Deduplicate using Set
        const uniqueNumbers = [...new Set(cleanedNumbers)];

        // Output results
        outputTextArea.value = uniqueNumbers.join('\n');
        
        // Update output count
        outputCount.textContent = `${uniqueNumbers.length} unique number${uniqueNumbers.length !== 1 ? 's' : ''}`;
        
        // Add a subtle animation to the output area
        outputTextArea.style.transform = 'scale(0.98)';
        setTimeout(() => {
            outputTextArea.style.transform = 'scale(1)';
            outputTextArea.style.transition = 'transform 0.2s ease';
        }, 50);
    });

    // Copy to clipboard
    copyBtn.addEventListener('click', () => {
        if (!outputTextArea.value) return;
        
        navigator.clipboard.writeText(outputTextArea.value).then(() => {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg> Copied!`;
            copyBtn.classList.add('copied');
            
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.classList.remove('copied');
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
        });
    });
});

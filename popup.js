// Popup script for JSON Automation Runner
document.addEventListener('DOMContentLoaded', function() {
    const jsonInput = document.getElementById('jsonInput');
    const runBtn = document.getElementById('runBtn');
    const clearBtn = document.getElementById('clearBtn');
    const showExampleBtn = document.getElementById('showExample');
    const statusDiv = document.getElementById('status');

    // Example JSON data
    const exampleJSON = {
        "steps": [
            { "action": "swipe", "startX": 360, "startY": 1520, "endX": 360, "endY": 760, "delay": 4000 },
            { "action": "tap", "x": 360, "y": 1480, "delay": 4000 },
            { "action": "type", "text": "OpenAI", "delay": 5000 }
        ]
    };

    // Show example button
    showExampleBtn.addEventListener('click', function() {
        jsonInput.value = JSON.stringify(exampleJSON, null, 2);
        showStatus('Example loaded. You can modify the coordinates and text as needed.', 'info');
    });

    // Clear button
    clearBtn.addEventListener('click', function() {
        jsonInput.value = '';
        hideStatus();
    });

    // Run automation button
    runBtn.addEventListener('click', async function() {
        const jsonText = jsonInput.value.trim();
        
        if (!jsonText) {
            showStatus('Please enter JSON steps to execute.', 'error');
            return;
        }

        try {
            // Parse JSON
            const automationData = JSON.parse(jsonText);
            
            // Validate structure
            if (!automationData.steps || !Array.isArray(automationData.steps)) {
                showStatus('Invalid JSON structure. Must contain a "steps" array.', 'error');
                return;
            }

            if (automationData.steps.length === 0) {
                showStatus('No steps found in the JSON.', 'error');
                return;
            }

            // Validate each step
            for (let i = 0; i < automationData.steps.length; i++) {
                const step = automationData.steps[i];
                if (!step.action) {
                    showStatus(`Step ${i + 1} is missing the "action" property.`, 'error');
                    return;
                }

                switch (step.action) {
                    case 'tap':
                        if (typeof step.x !== 'number' || typeof step.y !== 'number') {
                            showStatus(`Step ${i + 1} (tap): x and y coordinates must be numbers.`, 'error');
                            return;
                        }
                        break;
                    case 'swipe':
                        if (typeof step.startX !== 'number' || typeof step.startY !== 'number' ||
                            typeof step.endX !== 'number' || typeof step.endY !== 'number') {
                            showStatus(`Step ${i + 1} (swipe): startX, startY, endX, and endY must be numbers.`, 'error');
                            return;
                        }
                        break;
                    case 'type':
                        if (typeof step.text !== 'string' || step.text.trim() === '') {
                            showStatus(`Step ${i + 1} (type): text must be a non-empty string.`, 'error');
                            return;
                        }
                        break;
                    default:
                        showStatus(`Step ${i + 1}: Unknown action "${step.action}". Supported actions: tap, swipe, type.`, 'error');
                        return;
                }

                if (step.delay !== undefined && (typeof step.delay !== 'number' || step.delay < 0)) {
                    showStatus(`Step ${i + 1}: delay must be a non-negative number.`, 'error');
                    return;
                }
            }

            // Disable run button and show running status
            runBtn.disabled = true;
            runBtn.textContent = 'Running...';
            showStatus('Executing automation steps...', 'info');

            // Send message to background script
            const response = await chrome.runtime.sendMessage({
                action: 'executeSteps',
                steps: automationData.steps
            });

            if (response && response.success) {
                showStatus('Automation started successfully! Check the active tab to see the cursor movements.', 'success');
            } else {
                showStatus(`Failed to start automation: ${response?.error || 'Unknown error'}`, 'error');
            }

        } catch (error) {
            if (error.name === 'SyntaxError') {
                showStatus('Invalid JSON format. Please check your syntax.', 'error');
            } else {
                showStatus(`Error: ${error.message}`, 'error');
            }
        } finally {
            // Re-enable run button
            runBtn.disabled = false;
            runBtn.textContent = 'Run Automation';
        }
    });

    // Helper functions
    function showStatus(message, type) {
        statusDiv.textContent = message;
        statusDiv.className = `status ${type}`;
        statusDiv.style.display = 'block';
    }

    function hideStatus() {
        statusDiv.style.display = 'none';
    }

    // Load any saved JSON from storage
    chrome.storage.local.get(['savedAutomation'], function(result) {
        if (result.savedAutomation) {
            jsonInput.value = result.savedAutomation;
        }
    });

    // Auto-save JSON input as user types
    let saveTimeout;
    jsonInput.addEventListener('input', function() {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(function() {
            chrome.storage.local.set({ savedAutomation: jsonInput.value });
        }, 1000);
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl+Enter to run automation
        if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            runBtn.click();
        }
        
        // Ctrl+Shift+C to clear
        if (e.ctrlKey && e.shiftKey && e.key === 'C') {
            e.preventDefault();
            clearBtn.click();
        }
    });

    // Show initial status
    showStatus('Ready to run automation. Paste your JSON steps and click Run.', 'info');
});

// Content script for JSON Automation Runner
class AutomationRunner {
  constructor() {
    this.cursorOverlay = null;
    this.isRunning = false;
    this.createCursorOverlay();
    this.setupMessageListener();
  }

  createCursorOverlay() {
    // Create cursor overlay element
    this.cursorOverlay = document.createElement('div');
    this.cursorOverlay.id = 'automation-cursor';
    this.cursorOverlay.style.cssText = `
      position: fixed;
      width: 20px;
      height: 20px;
      background: rgba(255, 0, 0, 0.8);
      border: 2px solid #ff0000;
      border-radius: 50%;
      pointer-events: none;
      z-index: 10000;
      transition: all 0.1s ease;
      display: none;
    `;
    document.body.appendChild(this.cursorOverlay);
  }

  setupMessageListener() {
    // Listen for messages from the background script
    window.addEventListener('message', (event) => {
      if (event.source !== window) return;
      if (event.data.type === 'EXECUTE_AUTOMATION') {
        this.executeSteps(event.data.steps);
      }
    });

    // Make the function globally accessible for background script injection
    window.executeAutomationSteps = (steps) => {
      this.executeSteps(steps);
    };
  }

  async executeSteps(steps) {
    if (this.isRunning) {
      console.log('Automation already running');
      return;
    }

    this.isRunning = true;
    console.log('Starting automation with steps:', steps);

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      console.log(`Executing step ${i + 1}:`, step);

      try {
        await this.executeStep(step);
        
        // Wait for the specified delay
        if (step.delay) {
          await this.delay(step.delay);
        }
      } catch (error) {
        console.error(`Error executing step ${i + 1}:`, error);
      }
    }

    this.isRunning = false;
    this.hideCursor();
    console.log('Automation completed');
  }

  async executeStep(step) {
    switch (step.action) {
      case 'tap':
        return await this.executeTap(step.x, step.y);
      case 'swipe':
        return await this.executeSwipe(step.startX, step.startY, step.endX, step.endY);
      case 'type':
        return await this.executeType(step.text);
      default:
        throw new Error(`Unknown action: ${step.action}`);
    }
  }

  async executeTap(x, y) {
    console.log(`Tapping at (${x}, ${y})`);
    
    // Show cursor at tap location
    this.showCursor(x, y);
    
    // Create and dispatch mouse events
    const element = document.elementFromPoint(x, y);
    if (!element) {
      throw new Error(`No element found at coordinates (${x}, ${y})`);
    }

    const rect = element.getBoundingClientRect();
    const relativeX = x - rect.left;
    const relativeY = y - rect.top;

    // Mouse down
    element.dispatchEvent(new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
      view: window,
      detail: 1,
      screenX: x,
      screenY: y,
      clientX: x,
      clientY: y,
      button: 0,
      buttons: 1
    }));

    // Mouse up (click)
    element.dispatchEvent(new MouseEvent('mouseup', {
      bubbles: true,
      cancelable: true,
      view: window,
      detail: 1,
      screenX: x,
      screenY: y,
      clientX: x,
      clientY: y,
      button: 0,
      buttons: 0
    }));

    // Click event
    element.dispatchEvent(new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      view: window,
      detail: 1,
      screenX: x,
      screenY: y,
      clientX: x,
      clientY: y,
      button: 0,
      buttons: 0
    }));

    // Hide cursor after tap
    setTimeout(() => this.hideCursor(), 500);
  }

  async executeSwipe(startX, startY, endX, endY) {
    console.log(`Swiping from (${startX}, ${startY}) to (${endX}, ${endY})`);
    
    // Show cursor at start position
    this.showCursor(startX, startY);
    
    const element = document.elementFromPoint(startX, startY);
    if (!element) {
      throw new Error(`No element found at start coordinates (${startX}, ${startY})`);
    }

    const rect = element.getBoundingClientRect();
    const startRelativeX = startX - rect.left;
    const startRelativeY = startY - rect.top;
    const endRelativeX = endX - rect.left;
    const endRelativeY = endY - rect.top;

    // Mouse down at start position
    element.dispatchEvent(new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
      view: window,
      detail: 1,
      screenX: startX,
      screenY: startY,
      clientX: startX,
      clientY: startY,
      button: 0,
      buttons: 1
    }));

    // Animate cursor movement during swipe
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const progress = i / steps;
      const currentX = startX + (endX - startX) * progress;
      const currentY = startY + (endY - startY) * progress;
      
      this.showCursor(currentX, currentY);
      
      // Mouse move
      element.dispatchEvent(new MouseEvent('mousemove', {
        bubbles: true,
        cancelable: true,
        view: window,
        screenX: currentX,
        screenY: currentY,
        clientX: currentX,
        clientY: currentY,
        button: 0,
        buttons: 1
      }));

      await this.delay(50); // Small delay between moves for smooth animation
    }

    // Mouse up at end position
    element.dispatchEvent(new MouseEvent('mouseup', {
      bubbles: true,
      cancelable: true,
      view: window,
      detail: 1,
      screenX: endX,
      screenY: endY,
      clientX: endX,
      clientY: endY,
      button: 0,
      buttons: 0
    }));

    // Hide cursor after swipe
    setTimeout(() => this.hideCursor(), 500);
  }

  async executeType(text) {
    console.log(`Typing text: "${text}"`);
    
    // Find the active/focused input element
    const activeElement = document.activeElement;
    if (!activeElement || !this.isInputElement(activeElement)) {
      throw new Error('No active input element found');
    }

    // Focus the element if not already focused
    activeElement.focus();
    
    // Get cursor position
    const rect = activeElement.getBoundingClientRect();
    const cursorX = rect.left + (activeElement.selectionStart || 0) * 8; // Approximate character width
    const cursorY = rect.top + rect.height / 2;
    
    // Show cursor at input location
    this.showCursor(cursorX, cursorY);

    // Type the text character by character
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      
      // Update cursor position
      const charX = rect.left + (activeElement.selectionStart || 0) * 8 + i * 8;
      this.showCursor(charX, cursorY);
      
      // Insert character
      if (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA') {
        const start = activeElement.selectionStart || 0;
        const end = activeElement.selectionEnd || 0;
        const value = activeElement.value;
        
        activeElement.value = value.substring(0, start) + char + value.substring(end);
        activeElement.selectionStart = start + 1;
        activeElement.selectionEnd = start + 1;
        
        // Trigger input event
        activeElement.dispatchEvent(new Event('input', { bubbles: true }));
        activeElement.dispatchEvent(new Event('change', { bubbles: true }));
      }
      
      await this.delay(100); // Small delay between characters
    }

    // Hide cursor after typing
    setTimeout(() => this.hideCursor(), 500);
  }

  isInputElement(element) {
    const inputTypes = ['INPUT', 'TEXTAREA', 'DIV'];
    if (!inputTypes.includes(element.tagName)) return false;
    
    if (element.tagName === 'INPUT') {
      const inputTypes = ['text', 'email', 'password', 'search', 'tel', 'url', 'number'];
      return inputTypes.includes(element.type);
    }
    
    if (element.tagName === 'DIV') {
      return element.contentEditable === 'true';
    }
    
    return true;
  }

  showCursor(x, y) {
    if (this.cursorOverlay) {
      this.cursorOverlay.style.display = 'block';
      this.cursorOverlay.style.left = (x - 10) + 'px';
      this.cursorOverlay.style.top = (y - 10) + 'px';
    }
  }

  hideCursor() {
    if (this.cursorOverlay) {
      this.cursorOverlay.style.display = 'none';
    }
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Initialize the automation runner when the content script loads
const automationRunner = new AutomationRunner();
console.log('JSON Automation Runner content script loaded');

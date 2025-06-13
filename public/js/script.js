
/**
 * Form validation handler using Bootstrap's validation styles
 * This script handles form validation and provides user feedback
 */
(() => {
    'use strict';

    // Configuration
    const config = {
        formSelector: '.needs-validation',
        errorClass: 'is-invalid',
        successClass: 'is-valid',
        feedbackClass: 'invalid-feedback'
    };

    /**
     * Initialize form validation
     */
    function initializeFormValidation() {
        try {
            const forms = document.querySelectorAll(config.formSelector);
            
            if (!forms.length) {
                console.warn('No forms found with the selector:', config.formSelector);
                return;
            }

            Array.from(forms).forEach(form => {
                form.addEventListener('submit', handleFormSubmit);
                form.addEventListener('input', handleInputValidation);
            });
        } catch (error) {
            console.error('Error initializing form validation:', error);
        }
    }

    /**
     * Handle form submission
     * @param {Event} event - The submit event
     */
    function handleFormSubmit(event) {
        const form = event.target;
        
        if (!form.checkValidity()) {
            event.preventDefault();
            event.stopPropagation();
            showValidationFeedback(form);
        }

        form.classList.add('was-validated');
    }

    /**
     * Handle input validation on change
     * @param {Event} event - The input event
     */
    function handleInputValidation(event) {
        const input = event.target;
        validateInput(input);
    }

    /**
     * Validate a single input field
     * @param {HTMLInputElement} input - The input element to validate
     */
    function validateInput(input) {
        const isValid = input.checkValidity();
        input.classList.toggle(config.errorClass, !isValid);
        input.classList.toggle(config.successClass, isValid);
    }

    /**
     * Show validation feedback for all form fields
     * @param {HTMLFormElement} form - The form element
     */
    function showValidationFeedback(form) {
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => validateInput(input));
    }

    // Initialize form validation when the DOM is loaded
    document.addEventListener('DOMContentLoaded', initializeFormValidation);
})();

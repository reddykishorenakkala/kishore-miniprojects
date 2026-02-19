// ===== Global Variables =====
let formFields = [];
let selectedFieldId = null;
let draggedElement = null;
let fieldCounter = 0;
let undoStack = [];
let redoStack = [];

let formSettings = {
    title: 'Untitled Form',
    description: '',
    width: 'medium',
    theme: 'modern',
    primaryColor: '#667eea',
    showProgressBar: false,
    showRequiredIndicator: true
};

// ===== Field Templates =====
const fieldTemplates = {
    text: {
        type: 'text',
        label: 'Text Input',
        placeholder: 'Enter text...',
        required: false,
        helpText: ''
    },
    email: {
        type: 'email',
        label: 'Email Address',
        placeholder: 'name@example.com',
        required: false,
        helpText: ''
    },
    password: {
        type: 'password',
        label: 'Password',
        placeholder: '••••••••',
        required: false,
        helpText: ''
    },
    number: {
        type: 'number',
        label: 'Number',
        placeholder: '0',
        min: '',
        max: '',
        required: false,
        helpText: ''
    },
    tel: {
        type: 'tel',
        label: 'Phone Number',
        placeholder: '(123) 456-7890',
        required: false,
        helpText: ''
    },
    url: {
        type: 'url',
        label: 'Website URL',
        placeholder: 'https://example.com',
        required: false,
        helpText: ''
    },
    textarea: {
        type: 'textarea',
        label: 'Text Area',
        placeholder: 'Enter detailed text...',
        rows: 4,
        required: false,
        helpText: ''
    },
    select: {
        type: 'select',
        label: 'Dropdown',
        options: ['Option 1', 'Option 2', 'Option 3'],
        required: false,
        helpText: ''
    },
    radio: {
        type: 'radio',
        label: 'Radio Buttons',
        options: ['Option 1', 'Option 2', 'Option 3'],
        required: false,
        helpText: ''
    },
    checkbox: {
        type: 'checkbox',
        label: 'Checkboxes',
        options: ['Option 1', 'Option 2', 'Option 3'],
        required: false,
        helpText: ''
    },
    date: {
        type: 'date',
        label: 'Date',
        required: false,
        helpText: ''
    },
    time: {
        type: 'time',
        label: 'Time',
        required: false,
        helpText: ''
    },
    datetime: {
        type: 'datetime-local',
        label: 'Date & Time',
        required: false,
        helpText: ''
    },
    file: {
        type: 'file',
        label: 'File Upload',
        accept: '',
        multiple: false,
        required: false,
        helpText: ''
    },
    range: {
        type: 'range',
        label: 'Range Slider',
        min: 0,
        max: 100,
        step: 1,
        value: 50,
        required: false,
        helpText: ''
    },
    color: {
        type: 'color',
        label: 'Color Picker',
        required: false,
        helpText: ''
    },
    rating: {
        type: 'rating',
        label: 'Rating',
        maxRating: 5,
        required: false,
        helpText: ''
    },
    heading: {
        type: 'heading',
        text: 'Section Heading',
        level: 'h2'
    },
    paragraph: {
        type: 'paragraph',
        text: 'This is a paragraph text.'
    },
    divider: {
        type: 'divider'
    },
    spacer: {
        type: 'spacer',
        height: 20
    },
    html: {
        type: 'html',
        content: '<div>Custom HTML content</div>'
    },
    button: {
        type: 'button',
        text: 'Submit',
        buttonType: 'submit',
        style: 'primary'
    }
};

// ===== DOM Elements =====
const formCanvas = document.getElementById('formCanvas');
const componentsList = document.getElementById('componentsList');
const propertiesPanel = document.getElementById('propertiesPanel');
const propertiesContent = document.getElementById('propertiesContent');
const fieldCount = document.getElementById('fieldCount');

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    setupEventListeners();
    setupDragAndDrop();
    updateFieldCount();
}

// ===== Event Listeners =====
function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', switchTab);
    });

    // Header buttons
    document.getElementById('undoBtn').addEventListener('click', undo);
    document.getElementById('redoBtn').addEventListener('click', redo);
    document.getElementById('settingsBtn').addEventListener('click', () => openModal('formSettingsModal'));
    document.getElementById('clearBtn').addEventListener('click', clearForm);
    document.getElementById('saveFormBtn').addEventListener('click', () => openModal('saveFormModal'));
    document.getElementById('exportBtn').addEventListener('click', () => openModal('exportModal'));

    // Category filters
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', filterComponents);
    });

    // Search components
    document.querySelector('.search-components').addEventListener('input', searchComponents);

    // View buttons
    document.getElementById('desktopView').addEventListener('click', () => setView('desktop'));
    document.getElementById('tabletView').addEventListener('click', () => setView('tablet'));
    document.getElementById('mobileView').addEventListener('click', () => setView('mobile'));

    // Close properties panel
    document.getElementById('closeProperties').addEventListener('click', () => {
        selectedFieldId = null;
        propertiesContent.innerHTML = '<div class="no-selection"><i class="fas fa-hand-pointer"></i><p>Select a field to edit properties</p></div>';
        document.querySelectorAll('.form-field-wrapper').forEach(el => el.classList.remove('selected'));
    });

    // Modal close buttons
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });

    // Form settings
    document.getElementById('saveFormSettings').addEventListener('click', saveFormSettings);
    document.querySelectorAll('.theme-option').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.theme-option').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Save/Export
    document.getElementById('confirmSaveForm').addEventListener('click', saveForm);
    document.getElementById('cancelSaveForm').addEventListener('click', closeAllModals);
    
    // Export options
    document.querySelectorAll('.export-option').forEach(btn => {
        btn.addEventListener('click', function() {
            exportForm(this.dataset.format);
        });
    });

    // Code actions
    document.getElementById('copyCodeBtn').addEventListener('click', copyCode);
    document.getElementById('downloadCodeBtn').addEventListener('click', downloadCode);
    document.getElementById('codeType').addEventListener('change', updateGeneratedCode);

    // Test form
    document.getElementById('testFormBtn').addEventListener('click', testForm);
}

// ===== Drag and Drop =====
function setupDragAndDrop() {
    // Component items drag start
    document.querySelectorAll('.component-item').forEach(item => {
        item.addEventListener('dragstart', handleComponentDragStart);
        item.addEventListener('dragend', handleComponentDragEnd);
    });

    // Canvas drop zone
    formCanvas.addEventListener('dragover', handleCanvasDragOver);
    formCanvas.addEventListener('drop', handleCanvasDrop);
    formCanvas.addEventListener('dragleave', handleCanvasDragLeave);
}

function handleComponentDragStart(e) {
    draggedElement = e.currentTarget;
    e.currentTarget.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('fieldType', e.currentTarget.dataset.type);
}

function handleComponentDragEnd(e) {
    e.currentTarget.classList.remove('dragging');
    draggedElement = null;
}

function handleCanvasDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    formCanvas.classList.add('drag-over');
}

function handleCanvasDragLeave(e) {
    if (e.target === formCanvas) {
        formCanvas.classList.remove('drag-over');
    }
}

function handleCanvasDrop(e) {
    e.preventDefault();
    formCanvas.classList.remove('drag-over');
    
    const fieldType = e.dataTransfer.getData('fieldType');
    if (fieldType) {
        addField(fieldType);
    }
}

// ===== Field Management =====
function addField(type) {
    const template = { ...fieldTemplates[type] };
    const field = {
        id: `field-${++fieldCounter}`,
        ...template
    };

    formFields.push(field);
    saveToUndoStack();
    renderField(field);
    updateFieldCount();
    removeEmptyState();
    showToast('Field added successfully!');
}

function renderField(field) {
    const wrapper = document.createElement('div');
    wrapper.className = 'form-field-wrapper';
    wrapper.dataset.id = field.id;
    wrapper.draggable = true;

    wrapper.innerHTML = `
        <div class="field-actions">
            <button class="field-action-btn edit" onclick="editField('${field.id}')">
                <i class="fas fa-edit"></i>
            </button>
            <button class="field-action-btn duplicate" onclick="duplicateField('${field.id}')">
                <i class="fas fa-copy"></i>
            </button>
            <button class="field-action-btn delete" onclick="deleteField('${field.id}')">
                <i class="fas fa-trash"></i>
            </button>
        </div>
        ${generateFieldHTML(field)}
    `;

    wrapper.addEventListener('click', () => selectField(field.id));
    wrapper.addEventListener('dragstart', handleFieldDragStart);
    wrapper.addEventListener('dragover', handleFieldDragOver);
    wrapper.addEventListener('drop', handleFieldDrop);
    wrapper.addEventListener('dragend', handleFieldDragEnd);

    formCanvas.appendChild(wrapper);
}

function generateFieldHTML(field) {
    const requiredMark = field.required && formSettings.showRequiredIndicator ? '<span class="required">*</span>' : '';
    
    switch(field.type) {
        case 'text':
        case 'email':
        case 'password':
        case 'tel':
        case 'url':
        case 'number':
        case 'date':
        case 'time':
        case 'datetime-local':
        case 'color':
            return `
                <label class="form-field-label">${escapeHtml(field.label)}${requiredMark}</label>
                <input type="${field.type}" class="form-field-input" placeholder="${escapeHtml(field.placeholder || '')}" ${field.required ? 'required' : ''}>
                ${field.helpText ? `<p class="form-field-help">${escapeHtml(field.helpText)}</p>` : ''}
            `;
        
        case 'textarea':
            return `
                <label class="form-field-label">${escapeHtml(field.label)}${requiredMark}</label>
                <textarea class="form-field-input" rows="${field.rows || 4}" placeholder="${escapeHtml(field.placeholder || '')}" ${field.required ? 'required' : ''}></textarea>
                ${field.helpText ? `<p class="form-field-help">${escapeHtml(field.helpText)}</p>` : ''}
            `;
        
        case 'select':
            return `
                <label class="form-field-label">${escapeHtml(field.label)}${requiredMark}</label>
                <select class="form-field-input" ${field.required ? 'required' : ''}>
                    <option value="">Select an option</option>
                    ${field.options.map(opt => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`).join('')}
                </select>
                ${field.helpText ? `<p class="form-field-help">${escapeHtml(field.helpText)}</p>` : ''}
            `;
        
        case 'radio':
            return `
                <label class="form-field-label">${escapeHtml(field.label)}${requiredMark}</label>
                ${field.options.map((opt, i) => `
                    <div style="margin-bottom: 0.5rem;">
                        <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                            <input type="radio" name="${field.id}" value="${escapeHtml(opt)}" ${field.required ? 'required' : ''}>
                            <span>${escapeHtml(opt)}</span>
                        </label>
                    </div>
                `).join('')}
                ${field.helpText ? `<p class="form-field-help">${escapeHtml(field.helpText)}</p>` : ''}
            `;
        
        case 'checkbox':
            return `
                <label class="form-field-label">${escapeHtml(field.label)}${requiredMark}</label>
                ${field.options.map((opt, i) => `
                    <div style="margin-bottom: 0.5rem;">
                        <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                            <input type="checkbox" name="${field.id}[]" value="${escapeHtml(opt)}">
                            <span>${escapeHtml(opt)}</span>
                        </label>
                    </div>
                `).join('')}
                ${field.helpText ? `<p class="form-field-help">${escapeHtml(field.helpText)}</p>` : ''}
            `;
        
        case 'file':
            return `
                <label class="form-field-label">${escapeHtml(field.label)}${requiredMark}</label>
                <input type="file" class="form-field-input" ${field.accept ? `accept="${field.accept}"` : ''} ${field.multiple ? 'multiple' : ''} ${field.required ? 'required' : ''}>
                ${field.helpText ? `<p class="form-field-help">${escapeHtml(field.helpText)}</p>` : ''}
            `;
        
        case 'range':
            return `
                <label class="form-field-label">${escapeHtml(field.label)}${requiredMark}</label>
                <input type="range" class="form-field-input" min="${field.min}" max="${field.max}" step="${field.step}" value="${field.value}">
                <div style="display: flex; justify-content: space-between; margin-top: 0.5rem;">
                    <span>${field.min}</span>
                    <span>${field.value}</span>
                    <span>${field.max}</span>
                </div>
                ${field.helpText ? `<p class="form-field-help">${escapeHtml(field.helpText)}</p>` : ''}
            `;
        
        case 'rating':
            return `
                <label class="form-field-label">${escapeHtml(field.label)}${requiredMark}</label>
                <div style="font-size: 1.5rem; color: #f59e0b;">
                    ${Array(field.maxRating).fill('<i class="fas fa-star"></i>').join('')}
                </div>
                ${field.helpText ? `<p class="form-field-help">${escapeHtml(field.helpText)}</p>` : ''}
            `;
        
        case 'heading':
            const HeadingTag = field.level || 'h2';
            return `<${HeadingTag} style="margin-bottom: 1rem; color: var(--text-primary);">${escapeHtml(field.text)}</${HeadingTag}>`;
        
        case 'paragraph':
            return `<p style="margin-bottom: 1rem; color: var(--text-secondary);">${escapeHtml(field.text)}</p>`;
        
        case 'divider':
            return `<hr style="border: none; border-top: 2px solid var(--border-color); margin: 1.5rem 0;">`;
        
        case 'spacer':
            return `<div style="height: ${field.height}px;"></div>`;
        
        case 'html':
            return field.content;
        
        case 'button':
            return `<button type="${field.buttonType}" class="btn-${field.style}" style="background: var(--primary-gradient); color: white; padding: 0.75rem 2rem; border: none; border-radius: 10px; font-weight: 600; cursor: pointer;">${escapeHtml(field.text)}</button>`;
        
        default:
            return '<p>Unknown field type</p>';
    }
}

function selectField(fieldId) {
    selectedFieldId = fieldId;
    const field = formFields.find(f => f.id === fieldId);
    
    // Update selected state
    document.querySelectorAll('.form-field-wrapper').forEach(el => el.classList.remove('selected'));
    const wrapper = document.querySelector(`[data-id="${fieldId}"]`);
    if (wrapper) wrapper.classList.add('selected');
    
    // Show properties panel
    renderProperties(field);
}

function renderProperties(field) {
    let html = `<div class="property-group">
        <label>Field Type</label>
        <input type="text" value="${field.type}" disabled>
    </div>`;

    // Common properties
    if (field.label !== undefined) {
        html += `
            <div class="property-group">
                <label>Label</label>
                <input type="text" id="prop-label" value="${escapeHtml(field.label)}" onchange="updateFieldProperty('label', this.value)">
            </div>
        `;
    }

    if (field.placeholder !== undefined) {
        html += `
            <div class="property-group">
                <label>Placeholder</label>
                <input type="text" id="prop-placeholder" value="${escapeHtml(field.placeholder)}" onchange="updateFieldProperty('placeholder', this.value)">
            </div>
        `;
    }

    if (field.required !== undefined) {
        html += `
            <div class="property-group">
                <label class="checkbox-label">
                    <input type="checkbox" id="prop-required" ${field.required ? 'checked' : ''} onchange="updateFieldProperty('required', this.checked)">
                    <span>Required Field</span>
                </label>
            </div>
        `;
    }

    // Type-specific properties
    if (field.options) {
        html += `
            <div class="property-group">
                <label>Options</label>
                <div class="option-list" id="optionsList">
                    ${field.options.map((opt, i) => `
                        <div class="option-item">
                            <input type="text" value="${escapeHtml(opt)}" onchange="updateOption(${i}, this.value)">
                            <button onclick="removeOption(${i})"><i class="fas fa-times"></i></button>
                        </div>
                    `).join('')}
                </div>
                <button class="add-option-btn" onclick="addOption()">
                    <i class="fas fa-plus"></i> Add Option
                </button>
            </div>
        `;
    }

    if (field.rows !== undefined) {
        html += `
            <div class="property-group">
                <label>Rows</label>
                <input type="number" id="prop-rows" value="${field.rows}" min="1" max="20" onchange="updateFieldProperty('rows', parseInt(this.value))">
            </div>
        `;
    }

    if (field.min !== undefined) {
        html += `
            <div class="property-group">
                <label>Minimum Value</label>
                <input type="number" id="prop-min" value="${field.min}" onchange="updateFieldProperty('min', this.value)">
            </div>
        `;
    }

    if (field.max !== undefined) {
        html += `
            <div class="property-group">
                <label>Maximum Value</label>
                <input type="number" id="prop-max" value="${field.max}" onchange="updateFieldProperty('max', this.value)">
            </div>
        `;
    }

    if (field.text !== undefined) {
        html += `
            <div class="property-group">
                <label>Text</label>
                <textarea id="prop-text" onchange="updateFieldProperty('text', this.value)">${escapeHtml(field.text)}</textarea>
            </div>
        `;
    }

    if (field.content !== undefined) {
        html += `
            <div class="property-group">
                <label>HTML Content</label>
                <textarea id="prop-content" onchange="updateFieldProperty('content', this.value)">${escapeHtml(field.content)}</textarea>
            </div>
        `;
    }

    if (field.helpText !== undefined) {
        html += `
            <div class="property-group">
                <label>Help Text</label>
                <textarea id="prop-helpText" onchange="updateFieldProperty('helpText', this.value)">${escapeHtml(field.helpText)}</textarea>
            </div>
        `;
    }

    propertiesContent.innerHTML = html;
}

function updateFieldProperty(prop, value) {
    if (!selectedFieldId) return;
    
    const field = formFields.find(f => f.id === selectedFieldId);
    if (field) {
        field[prop] = value;
        saveToUndoStack();
        rerenderField(selectedFieldId);
    }
}

function updateOption(index, value) {
    if (!selectedFieldId) return;
    
    const field = formFields.find(f => f.id === selectedFieldId);
    if (field && field.options) {
        field.options[index] = value;
        saveToUndoStack();
        rerenderField(selectedFieldId);
    }
}

function addOption() {
    if (!selectedFieldId) return;
    
    const field = formFields.find(f => f.id === selectedFieldId);
    if (field && field.options) {
        field.options.push(`Option ${field.options.length + 1}`);
        saveToUndoStack();
        rerenderField(selectedFieldId);
        renderProperties(field);
    }
}

function removeOption(index) {
    if (!selectedFieldId) return;
    
    const field = formFields.find(f => f.id === selectedFieldId);
    if (field && field.options && field.options.length > 1) {
        field.options.splice(index, 1);
        saveToUndoStack();
        rerenderField(selectedFieldId);
        renderProperties(field);
    }
}

function rerenderField(fieldId) {
    const field = formFields.find(f => f.id === fieldId);
    const wrapper = document.querySelector(`[data-id="${fieldId}"]`);
    
    if (field && wrapper) {
        const actions = wrapper.querySelector('.field-actions').outerHTML;
        wrapper.innerHTML = actions + generateFieldHTML(field);
    }
}

function editField(fieldId) {
    selectField(fieldId);
}

function duplicateField(fieldId) {
    const field = formFields.find(f => f.id === fieldId);
    if (field) {
        const duplicate = {
            ...field,
            id: `field-${++fieldCounter}`,
            label: field.label + ' (Copy)'
        };
        formFields.push(duplicate);
        saveToUndoStack();
        renderField(duplicate);
        updateFieldCount();
        showToast('Field duplicated!');
    }
}

function deleteField(fieldId) {
    if (confirm('Are you sure you want to delete this field?')) {
        formFields = formFields.filter(f => f.id !== fieldId);
        const wrapper = document.querySelector(`[data-id="${fieldId}"]`);
        if (wrapper) wrapper.remove();
        
        saveToUndoStack();
        updateFieldCount();
        showToast('Field deleted!');
        
        if (selectedFieldId === fieldId) {
            selectedFieldId = null;
            propertiesContent.innerHTML = '<div class="no-selection"><i class="fas fa-hand-pointer"></i><p>Select a field to edit properties</p></div>';
        }
        
        if (formFields.length === 0) {
            showEmptyState();
        }
    }
}

// ===== Field Reordering =====
function handleFieldDragStart(e) {
    e.stopPropagation();
    draggedElement = e.currentTarget;
    e.currentTarget.classList.add('dragging');
}

function handleFieldDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    const afterElement = getDragAfterElement(formCanvas, e.clientY);
    if (afterElement == null) {
        formCanvas.appendChild(draggedElement);
    } else {
        formCanvas.insertBefore(draggedElement, afterElement);
    }
}

function handleFieldDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    reorderFields();
}

function handleFieldDragEnd(e) {
    e.currentTarget.classList.remove('dragging');
    draggedElement = null;
}

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.form-field-wrapper:not(.dragging)')];
    
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function reorderFields() {
    const wrappers = [...formCanvas.querySelectorAll('.form-field-wrapper')];
    const newOrder = wrappers.map(w => w.dataset.id);
    
    formFields = newOrder.map(id => formFields.find(f => f.id === id)).filter(Boolean);
    saveToUndoStack();
}

// ===== Undo/Redo =====
function saveToUndoStack() {
    undoStack.push(JSON.stringify(formFields));
    if (undoStack.length > 50) undoStack.shift();
    redoStack = [];
}

function undo() {
    if (undoStack.length > 1) {
        redoStack.push(undoStack.pop());
        formFields = JSON.parse(undoStack[undoStack.length - 1]);
        renderAllFields();
        showToast('Undo successful!');
    }
}

function redo() {
    if (redoStack.length > 0) {
        const state = redoStack.pop();
        undoStack.push(state);
        formFields = JSON.parse(state);
        renderAllFields();
        showToast('Redo successful!');
    }
}

// ===== Rendering =====
function renderAllFields() {
    formCanvas.innerHTML = '';
    if (formFields.length === 0) {
        showEmptyState();
    } else {
        formFields.forEach(field => renderField(field));
    }
    updateFieldCount();
}

function removeEmptyState() {
    const emptyState = formCanvas.querySelector('.empty-state');
    if (emptyState) emptyState.remove();
}

function showEmptyState() {
    formCanvas.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-mouse-pointer"></i>
            <h3>Start Building Your Form</h3>
            <p>Drag and drop fields from the left sidebar</p>
        </div>
    `;
}

function updateFieldCount() {
    fieldCount.textContent = formFields.length;
}

// ===== Tab Switching =====
function switchTab(e) {
    const tabName = e.currentTarget.dataset.tab;
    
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    e.currentTarget.classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    // Special actions for tabs
    if (tabName === 'preview') {
        renderPreview();
    } else if (tabName === 'code') {
        updateGeneratedCode();
    }
}

// ===== Preview =====
function renderPreview() {
    const previewForm = document.getElementById('previewForm');
    previewForm.innerHTML = '';
    
    if (formSettings.title) {
        const title = document.createElement('h2');
        title.textContent = formSettings.title;
        title.style.marginBottom = '1rem';
        previewForm.appendChild(title);
    }
    
    if (formSettings.description) {
        const desc = document.createElement('p');
        desc.textContent = formSettings.description;
        desc.style.marginBottom = '2rem';
        desc.style.color = 'var(--text-secondary)';
        previewForm.appendChild(desc);
    }
    
    formFields.forEach(field => {
        const wrapper = document.createElement('div');
        wrapper.style.marginBottom = '1.5rem';
        wrapper.innerHTML = generateFieldHTML(field);
        previewForm.appendChild(wrapper);
    });
}

function testForm() {
    showToast('Form validation test - Check console for results');
    const previewForm = document.getElementById('previewForm');
    const formData = new FormData(previewForm);
    console.log('Form Data:', Object.fromEntries(formData));
}

// ===== Code Generation =====
function updateGeneratedCode() {
    const codeType = document.getElementById('codeType').value;
    const codeElement = document.getElementById('generatedCode');
    
    let code = '';
    switch(codeType) {
        case 'html':
            code = generateHTMLCode();
            break;
        case 'react':
            code = generateReactCode();
            break;
        case 'vue':
            code = generateVueCode();
            break;
        case 'json':
            code = generateJSONSchema();
            break;
    }
    
    codeElement.textContent = code;
}

function generateHTMLCode() {
    let html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(formSettings.title)}</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 2rem auto; padding: 2rem; }
        .form-group { margin-bottom: 1.5rem; }
        label { display: block; margin-bottom: 0.5rem; font-weight: 600; }
        input, select, textarea { width: 100%; padding: 0.75rem; border: 2px solid #e2e8f0; border-radius: 8px; }
        button { background: #667eea; color: white; padding: 0.75rem 2rem; border: none; border-radius: 8px; cursor: pointer; }
    </style>
</head>
<body>
    <form id="myForm">
        ${formSettings.title ? `<h2>${escapeHtml(formSettings.title)}</h2>` : ''}
        ${formSettings.description ? `<p>${escapeHtml(formSettings.description)}</p>` : ''}
        ${formFields.map(field => `<div class="form-group">${generateFieldHTML(field)}</div>`).join('\n        ')}
    </form>
</body>
</html>`;
    return html;
}

function generateReactCode() {
    return `import React, { useState } from 'react';

function ${formSettings.title.replace(/\s+/g, '')}Form() {
    const [formData, setFormData] = useState({});
    
    const handleSubmit = (e) => {
        e.preventDefault();
        console.log(formData);
    };
    
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };
    
    return (
        <form onSubmit={handleSubmit}>
            ${formSettings.title ? `<h2>${escapeHtml(formSettings.title)}</h2>` : ''}
            ${formFields.map(field => {
                if (field.type === 'text' || field.type === 'email') {
                    return `<div>
                <label>${escapeHtml(field.label)}</label>
                <input 
                    type="${field.type}"
                    name="${field.id}"
                    placeholder="${escapeHtml(field.placeholder)}"
                    ${field.required ? 'required' : ''}
                    onChange={handleChange}
                />
            </div>`;
                }
                return '';
            }).join('\n            ')}
        </form>
    );
}

export default ${formSettings.title.replace(/\s+/g, '')}Form;`;
}

function generateVueCode() {
    return `<template>
    <form @submit.prevent="handleSubmit">
        ${formSettings.title ? `<h2>${escapeHtml(formSettings.title)}</h2>` : ''}
        ${formFields.map(field => {
            if (field.type === 'text' || field.type === 'email') {
                return `<div>
            <label>${escapeHtml(field.label)}</label>
            <input 
                type="${field.type}"
                v-model="formData.${field.id}"
                placeholder="${escapeHtml(field.placeholder)}"
                ${field.required ? 'required' : ''}
            />
        </div>`;
            }
            return '';
        }).join('\n        ')}
    </form>
</template>

<script>
export default {
    data() {
        return {
            formData: {}
        }
    },
    methods: {
        handleSubmit() {
            console.log(this.formData);
        }
    }
}
</script>`;
}

function generateJSONSchema() {
    return JSON.stringify({
        title: formSettings.title,
        description: formSettings.description,
        fields: formFields.map(field => ({
            id: field.id,
            type: field.type,
            label: field.label,
            required: field.required,
            ...field
        }))
    }, null, 2);
}

function copyCode() {
    const code = document.getElementById('generatedCode').textContent;
    navigator.clipboard.writeText(code);
    showToast('Code copied to clipboard!');
}

function downloadCode() {
    const codeType = document.getElementById('codeType').value;
    const code = document.getElementById('generatedCode').textContent;
    const extensions = { html: 'html', react: 'jsx', vue: 'vue', json: 'json' };
    
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `form.${extensions[codeType]}`;
    a.click();
    URL.revokeObjectURL(url);
    
    showToast('Code downloaded!');
}

// ===== Settings =====
function saveFormSettings() {
    formSettings.title = document.getElementById('formTitle').value;
    formSettings.description = document.getElementById('formDescription').value;
    formSettings.width = document.getElementById('formWidth').value;
    formSettings.theme = document.querySelector('.theme-option.active').dataset.theme;
    formSettings.primaryColor = document.getElementById('primaryColor').value;
    formSettings.showProgressBar = document.getElementById('showProgressBar').checked;
    formSettings.showRequiredIndicator = document.getElementById('showRequiredIndicator').checked;
    
    closeAllModals();
    renderAllFields();
    showToast('Form settings saved!');
}

// ===== Utilities =====
function filterComponents(e) {
    document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
    e.currentTarget.classList.add('active');
    
    const category = e.currentTarget.dataset.category;
    document.querySelectorAll('.component-category').forEach(cat => {
        if (category === 'all' || cat.dataset.category === category) {
            cat.style.display = 'block';
        } else {
            cat.style.display = 'none';
        }
    });
}

function searchComponents(e) {
    const search = e.target.value.toLowerCase();
    document.querySelectorAll('.component-item').forEach(item => {
        const text = item.textContent.toLowerCase();
        item.style.display = text.includes(search) ? 'flex' : 'none';
    });
}

function setView(view) {
    document.querySelectorAll('.toolbar-btn').forEach(btn => btn.classList.remove('active'));
    event.currentTarget.classList.add('active');
    
    const widths = { desktop: '100%', tablet: '768px', mobile: '375px' };
    formCanvas.style.maxWidth = widths[view];
    formCanvas.style.margin = '0 auto';
}

function clearForm() {
    if (confirm('Are you sure you want to clear the entire form?')) {
        formFields = [];
        formCanvas.innerHTML = '';
        showEmptyState();
        updateFieldCount();
        showToast('Form cleared!');
    }
}

function saveForm() {
    const formName = document.getElementById('saveFormName').value.trim();
    if (!formName) {
        alert('Please enter a form name');
        return;
    }
    
    const savedForms = JSON.parse(localStorage.getItem('savedForms') || '[]');
    savedForms.push({
        name: formName,
        settings: formSettings,
        fields: formFields,
        savedAt: new Date().toISOString()
    });
    
    localStorage.setItem('savedForms', JSON.stringify(savedForms));
    closeAllModals();
    showToast('Form saved successfully!');
}

function exportForm(format) {
    switch(format) {
        case 'html':
            downloadCode();
            break;
        case 'json':
            const json = JSON.stringify({ settings: formSettings, fields: formFields }, null, 2);
            downloadFile(json, 'form.json', 'application/json');
            break;
        case 'pdf':
            showToast('PDF export - Feature coming soon!');
            break;
        case 'image':
            showToast('Image export - Feature coming soon!');
            break;
    }
    closeAllModals();
}

function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    toastMessage.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.toString().replace(/[&<>"']/g, m => map[m]);
}

console.log('%c📝 Form Builder Loaded! ', 'background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 10px; border-radius: 5px; font-size: 14px; font-weight: bold;');
console.log('%cStart building your form by dragging fields from the sidebar!', 'color: #667eea; font-size: 12px;');

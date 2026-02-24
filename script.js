/**
 * ============================================
 * PREMIUM iPHONE-STYLE NOTE TRACKER
 * JavaScript Application Logic
 * ============================================
 * 
 * Features:
 * - CRUD Operations for Notes
 * - LocalStorage Persistence
 * - Search & Filter Functionality
 * - Import/Export JSON
 * - Dark/Light Mode Toggle
 * - Smooth Animations
 * 
 * Author: Senior UI/UX Engineer
 * Version: 1.0.0
 * ============================================
 */

// ============================================
// INITIALIZATION & DOM ELEMENTS
// ============================================

/**
 * Initialize Lucide icons when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    lucide.createIcons();
    
    // Initialize the application
    App.init();
});

/**
 * Main Application Object
 * Contains all application logic and state management
 */
const App = {
    // ============================================
    // DOM ELEMENT REFERENCES
    // ============================================
    elements: {
        // Navigation
        themeToggle: null,
        importBtn: null,
        exportBtn: null,
        fileInput: null,
        
        // Search & Filter
        searchInput: null,
        clearSearch: null,
        filterSubject: null,
        
        // Notes Display
        notesGrid: null,
        notesCount: null,
        emptyState: null,
        
        // Add/Edit Modal
        noteModal: null,
        modalTitle: null,
        noteForm: null,
        noteId: null,
        noteTitle: null,
        noteSubject: null,
        noteDescription: null,
        titleCharCount: null,
        descCharCount: null,
        addNoteBtn: null,
        closeModal: null,
        cancelBtn: null,
        saveBtn: null,
        
        // Delete Modal
        deleteModal: null,
        cancelDelete: null,
        confirmDelete: null,
        
        // Toast
        toast: null,
        toastMessage: null
    },
    
    // ============================================
    // APPLICATION STATE
    // ============================================
    state: {
        notes: [],                    // Array to store all notes
        currentNoteId: null,          // ID of note being edited/deleted
        searchTerm: '',               // Current search term
        filterSubject: 'all',         // Current subject filter
        theme: 'light'                // Current theme
    },
    
    // ============================================
    // INITIALIZATION
    // ============================================
    
    /**
     * Initialize the application
     * Sets up DOM references, event listeners, and loads data
     */
    init() {
        this.cacheElements();
        this.bindEvents();
        this.loadTheme();
        this.loadNotes();
        this.renderNotes();
        
        console.log('📝 Note Tracker initialized successfully!');
    },
    
    /**
     * Cache all DOM element references for performance
     */
    cacheElements() {
        // Navigation elements
        this.elements.themeToggle = document.getElementById('themeToggle');
        this.elements.importBtn = document.getElementById('importBtn');
        this.elements.exportBtn = document.getElementById('exportBtn');
        this.elements.fileInput = document.getElementById('fileInput');
        
        // Search & Filter elements
        this.elements.searchInput = document.getElementById('searchInput');
        this.elements.clearSearch = document.getElementById('clearSearch');
        this.elements.filterSubject = document.getElementById('filterSubject');
        
        // Notes display elements
        this.elements.notesGrid = document.getElementById('notesGrid');
        this.elements.notesCount = document.getElementById('notesCount');
        this.elements.emptyState = document.getElementById('emptyState');
        
        // Add/Edit Modal elements
        this.elements.noteModal = document.getElementById('noteModal');
        this.elements.modalTitle = document.getElementById('modalTitle');
        this.elements.noteForm = document.getElementById('noteForm');
        this.elements.noteId = document.getElementById('noteId');
        this.elements.noteTitle = document.getElementById('noteTitle');
        this.elements.noteSubject = document.getElementById('noteSubject');
        this.elements.noteDescription = document.getElementById('noteDescription');
        this.elements.titleCharCount = document.getElementById('titleCharCount');
        this.elements.descCharCount = document.getElementById('descCharCount');
        this.elements.addNoteBtn = document.getElementById('addNoteBtn');
        this.elements.closeModal = document.getElementById('closeModal');
        this.elements.cancelBtn = document.getElementById('cancelBtn');
        this.elements.saveBtn = document.getElementById('saveBtn');
        
        // Delete Modal elements
        this.elements.deleteModal = document.getElementById('deleteModal');
        this.elements.cancelDelete = document.getElementById('cancelDelete');
        this.elements.confirmDelete = document.getElementById('confirmDelete');
        
        // Toast elements
        this.elements.toast = document.getElementById('toast');
        this.elements.toastMessage = document.getElementById('toastMessage');
    },
    
    /**
     * Bind all event listeners
     */
    bindEvents() {
        // Theme toggle
        this.elements.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Import/Export
        this.elements.importBtn.addEventListener('click', () => this.elements.fileInput.click());
        this.elements.exportBtn.addEventListener('click', () => this.exportNotes());
        this.elements.fileInput.addEventListener('change', (e) => this.importNotes(e));
        
        // Search functionality
        this.elements.searchInput.addEventListener('input', (e) => this.handleSearch(e));
        this.elements.clearSearch.addEventListener('click', () => this.clearSearch());
        
        // Filter functionality
        this.elements.filterSubject.addEventListener('change', (e) => this.handleFilter(e));
        
        // Add note button
        this.elements.addNoteBtn.addEventListener('click', () => this.openAddModal());
        
        // Modal controls
        this.elements.closeModal.addEventListener('click', () => this.closeNoteModal());
        this.elements.cancelBtn.addEventListener('click', () => this.closeNoteModal());
        this.elements.noteForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        
        // Character counters
        this.elements.noteTitle.addEventListener('input', (e) => this.updateCharCount(e, 'title'));
        this.elements.noteDescription.addEventListener('input', (e) => this.updateCharCount(e, 'desc'));
        
        // Delete modal controls
        this.elements.cancelDelete.addEventListener('click', () => this.closeDeleteModal());
        this.elements.confirmDelete.addEventListener('click', () => this.deleteNote());
        
        // Close modals on overlay click
        this.elements.noteModal.addEventListener('click', (e) => {
            if (e.target === this.elements.noteModal) this.closeNoteModal();
        });
        this.elements.deleteModal.addEventListener('click', (e) => {
            if (e.target === this.elements.deleteModal) this.closeDeleteModal();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Notes grid event delegation
        this.elements.notesGrid.addEventListener('click', (e) => this.handleNoteClick(e));
    },
    
    // ============================================
    // THEME MANAGEMENT
    // ============================================
    
    /**
     * Load saved theme from localStorage
     */
    loadTheme() {
        const savedTheme = localStorage.getItem('noteTrackerTheme') || 'light';
        this.state.theme = savedTheme;
        this.applyTheme();
    },
    
    /**
     * Toggle between light and dark themes
     */
    toggleTheme() {
        this.state.theme = this.state.theme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        localStorage.setItem('noteTrackerTheme', this.state.theme);
        
        // Re-initialize icons after theme change
        setTimeout(() => lucide.createIcons(), 100);
    },
    
    /**
     * Apply the current theme to the document
     */
    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.state.theme);
    },
    
    // ============================================
    // LOCAL STORAGE OPERATIONS
    // ============================================
    
    /**
     * Load notes from localStorage
     */
    loadNotes() {
        try {
            const savedNotes = localStorage.getItem('noteTrackerNotes');
            this.state.notes = savedNotes ? JSON.parse(savedNotes) : [];
        } catch (error) {
            console.error('Error loading notes:', error);
            this.state.notes = [];
        }
    },
    
    /**
     * Save notes to localStorage
     */
    saveNotes() {
        try {
            localStorage.setItem('noteTrackerNotes', JSON.stringify(this.state.notes));
        } catch (error) {
            console.error('Error saving notes:', error);
            this.showToast('Error saving notes', 'error');
        }
    },
    
    // ============================================
    // NOTE RENDERING
    // ============================================
    
    /**
     * Render all notes to the grid
     * Applies current search and filter criteria
     */
    renderNotes() {
        // Get filtered notes
        const filteredNotes = this.getFilteredNotes();
        
        // Sort by date (newest first)
        filteredNotes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        // Update notes count
        this.updateNotesCount(filteredNotes.length);
        
        // Clear current grid
        this.elements.notesGrid.innerHTML = '';
        
        // Show empty state if no notes
        if (filteredNotes.length === 0) {
            this.elements.emptyState.classList.add('visible');
            this.elements.notesGrid.style.display = 'none';
            lucide.createIcons();
            return;
        }
        
        // Hide empty state and show grid
        this.elements.emptyState.classList.remove('visible');
        this.elements.notesGrid.style.display = 'grid';
        
        // Render each note card
        filteredNotes.forEach((note, index) => {
            const noteCard = this.createNoteCard(note, index);
            this.elements.notesGrid.appendChild(noteCard);
        });
        
        // Re-initialize Lucide icons
        lucide.createIcons();
    },
    
    /**
     * Create a note card element
     * @param {Object} note - The note data
     * @param {number} index - Animation delay index
     * @returns {HTMLElement} - The note card element
     */
    createNoteCard(note, index) {
        const card = document.createElement('div');
        card.className = 'note-card';
        card.dataset.id = note.id;
        card.style.animationDelay = `${index * 0.05}s`;
        
        // Set accent color based on subject
        const subjectColors = {
            work: '#FF9500',
            personal: '#AF52DE',
            ideas: '#5AC8FA',
            study: '#007AFF',
            shopping: '#34C759',
            health: '#FF2D55',
            finance: '#30D158',
            other: '#8E8E93'
        };
        card.style.setProperty('--card-accent', subjectColors[note.subject] || '#007AFF');
        
        // Highlight search term in title
        const highlightedTitle = this.highlightText(note.title, this.state.searchTerm);
        
        // Create preview (first 120 characters)
        const preview = note.description.length > 120 
            ? note.description.substring(0, 120) + '...' 
            : note.description;
        
        // Format date
        const formattedDate = this.formatDate(note.createdAt);
        
        card.innerHTML = `
            <div class="note-card-header">
                <h3 class="note-title">${highlightedTitle}</h3>
                <div class="note-actions">
                    <button class="note-action-btn edit" data-action="edit" title="Edit Note">
                        <i data-lucide="pencil"></i>
                    </button>
                    <button class="note-action-btn delete" data-action="delete" title="Delete Note">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </div>
            <span class="note-subject-tag ${note.subject}">${note.subject}</span>
            <p class="note-preview">${this.escapeHtml(preview)}</p>
            <div class="note-date">
                <i data-lucide="calendar"></i>
                <span>${formattedDate}</span>
            </div>
        `;
        
        return card;
    },
    
    /**
     * Update the notes count display
     * @param {number} count - Number of notes to display
     */
    updateNotesCount(count) {
        const text = count === 1 ? '1 note' : `${count} notes`;
        this.elements.notesCount.textContent = text;
    },
    
    /**
     * Get filtered notes based on search and filter criteria
     * @returns {Array} - Filtered notes array
     */
    getFilteredNotes() {
        return this.state.notes.filter(note => {
            // Check subject filter
            const matchesSubject = this.state.filterSubject === 'all' || 
                                   note.subject === this.state.filterSubject;
            
            // Check search term
            const searchLower = this.state.searchTerm.toLowerCase();
            const matchesSearch = this.state.searchTerm === '' ||
                                  note.title.toLowerCase().includes(searchLower) ||
                                  note.description.toLowerCase().includes(searchLower);
            
            return matchesSubject && matchesSearch;
        });
    },
    
    // ============================================
    // SEARCH & FILTER
    // ============================================
    
    /**
     * Handle search input
     * @param {Event} e - Input event
     */
    handleSearch(e) {
        this.state.searchTerm = e.target.value.trim();
        
        // Show/hide clear button
        if (this.state.searchTerm) {
            this.elements.clearSearch.classList.add('visible');
        } else {
            this.elements.clearSearch.classList.remove('visible');
        }
        
        // Re-render notes with search applied
        this.renderNotes();
    },
    
    /**
     * Clear search input and results
     */
    clearSearch() {
        this.elements.searchInput.value = '';
        this.state.searchTerm = '';
        this.elements.clearSearch.classList.remove('visible');
        this.renderNotes();
    },
    
    /**
     * Handle subject filter change
     * @param {Event} e - Change event
     */
    handleFilter(e) {
        this.state.filterSubject = e.target.value;
        this.renderNotes();
    },
    
    /**
     * Highlight search term in text
     * @param {string} text - Original text
     * @param {string} term - Term to highlight
     * @returns {string} - Text with highlighted term
     */
    highlightText(text, term) {
        if (!term) return this.escapeHtml(text);
        
        const escapedText = this.escapeHtml(text);
        const escapedTerm = this.escapeHtml(term);
        const regex = new RegExp(`(${escapedTerm})`, 'gi');
        
        return escapedText.replace(regex, '<span class="highlight">$1</span>');
    },
    
    // ============================================
    // MODAL MANAGEMENT
    // ============================================
    
    /**
     * Open the add note modal
     */
    openAddModal() {
        this.resetForm();
        this.elements.modalTitle.textContent = 'New Note';
        this.elements.saveBtn.querySelector('span').textContent = 'Save Note';
        this.elements.noteModal.classList.add('active');
        
        // Focus on title input
        setTimeout(() => this.elements.noteTitle.focus(), 300);
        
        // Re-initialize icons
        lucide.createIcons();
    },
    
    /**
     * Open the edit note modal
     * @param {string} noteId - ID of note to edit
     */
    openEditModal(noteId) {
        const note = this.state.notes.find(n => n.id === noteId);
        if (!note) return;
        
        // Populate form with note data
        this.elements.noteId.value = note.id;
        this.elements.noteTitle.value = note.title;
        this.elements.noteSubject.value = note.subject;
        this.elements.noteDescription.value = note.description;
        
        // Update character counts
        this.elements.titleCharCount.textContent = note.title.length;
        this.elements.descCharCount.textContent = note.description.length;
        
        // Update modal title and button
        this.elements.modalTitle.textContent = 'Edit Note';
        this.elements.saveBtn.querySelector('span').textContent = 'Update Note';
        
        // Show modal
        this.elements.noteModal.classList.add('active');
        
        // Focus on title
        setTimeout(() => this.elements.noteTitle.focus(), 300);
        
        // Re-initialize icons
        lucide.createIcons();
    },
    
    /**
     * Close the note modal
     */
    closeNoteModal() {
        this.elements.noteModal.classList.remove('active');
        this.resetForm();
    },
    
    /**
     * Open the delete confirmation modal
     * @param {string} noteId - ID of note to delete
     */
    openDeleteModal(noteId) {
        this.state.currentNoteId = noteId;
        this.elements.deleteModal.classList.add('active');
        lucide.createIcons();
    },
    
    /**
     * Close the delete confirmation modal
     */
    closeDeleteModal() {
        this.elements.deleteModal.classList.remove('active');
        this.state.currentNoteId = null;
    },
    
    /**
     * Reset the note form to default state
     */
    resetForm() {
        this.elements.noteForm.reset();
        this.elements.noteId.value = '';
        this.elements.titleCharCount.textContent = '0';
        this.elements.descCharCount.textContent = '0';
    },
    
    // ============================================
    // CRUD OPERATIONS
    // ============================================
    
    /**
     * Handle form submission (add/edit note)
     * @param {Event} e - Submit event
     */
    handleFormSubmit(e) {
        e.preventDefault();
        
        const noteId = this.elements.noteId.value;
        const title = this.elements.noteTitle.value.trim();
        const subject = this.elements.noteSubject.value;
        const description = this.elements.noteDescription.value.trim();
        
        // Validate inputs
        if (!title || !subject || !description) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }
        
        if (noteId) {
            // Update existing note
            this.updateNote(noteId, { title, subject, description });
        } else {
            // Create new note
            this.addNote({ title, subject, description });
        }
        
        // Close modal and re-render
        this.closeNoteModal();
        this.renderNotes();
    },
    
    /**
     * Add a new note
     * @param {Object} noteData - Note data (title, subject, description)
     */
    addNote(noteData) {
        const newNote = {
            id: this.generateId(),
            title: noteData.title,
            subject: noteData.subject,
            description: noteData.description,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        this.state.notes.push(newNote);
        this.saveNotes();
        this.showToast('Note created successfully! ✨');
    },
    
    /**
     * Update an existing note
     * @param {string} noteId - ID of note to update
     * @param {Object} noteData - Updated note data
     */
    updateNote(noteId, noteData) {
        const noteIndex = this.state.notes.findIndex(n => n.id === noteId);
        if (noteIndex === -1) return;
        
        this.state.notes[noteIndex] = {
            ...this.state.notes[noteIndex],
            title: noteData.title,
            subject: noteData.subject,
            description: noteData.description,
            updatedAt: new Date().toISOString()
        };
        
        this.saveNotes();
        this.showToast('Note updated successfully! ✏️');
    },
    
    /**
     * Delete the current note
     */
    deleteNote() {
        if (!this.state.currentNoteId) return;
        
        // Find and animate the card
        const card = document.querySelector(`[data-id="${this.state.currentNoteId}"]`);
        if (card) {
            card.classList.add('removing');
        }
        
        // Remove note after animation
        setTimeout(() => {
            this.state.notes = this.state.notes.filter(n => n.id !== this.state.currentNoteId);
            this.saveNotes();
            this.closeDeleteModal();
            this.renderNotes();
            this.showToast('Note deleted successfully! 🗑️');
        }, 300);
    },
    
    // ============================================
    // IMPORT/EXPORT
    // ============================================
    
    /**
     * Export notes as JSON file
     */
    exportNotes() {
        if (this.state.notes.length === 0) {
            this.showToast('No notes to export', 'warning');
            return;
        }
        
        const dataStr = JSON.stringify(this.state.notes, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `notes_export_${this.formatDateForFile(new Date())}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        this.showToast('Notes exported successfully! 📁');
    },
    
    /**
     * Import notes from JSON file
     * @param {Event} e - File input change event
     */
    importNotes(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        
        reader.onload = (event) => {
            try {
                const importedNotes = JSON.parse(event.target.result);
                
                // Validate imported data
                if (!Array.isArray(importedNotes)) {
                    throw new Error('Invalid format');
                }
                
                // Validate each note has required fields
                const validNotes = importedNotes.filter(note => 
                    note.title && note.subject && note.description
                );
                
                if (validNotes.length === 0) {
                    throw new Error('No valid notes found');
                }
                
                // Add imported notes with new IDs to avoid conflicts
                validNotes.forEach(note => {
                    const newNote = {
                        id: this.generateId(),
                        title: note.title,
                        subject: note.subject,
                        description: note.description,
                        createdAt: note.createdAt || new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                    this.state.notes.push(newNote);
                });
                
                this.saveNotes();
                this.renderNotes();
                this.showToast(`${validNotes.length} notes imported successfully! 📥`);
                
            } catch (error) {
                console.error('Import error:', error);
                this.showToast('Invalid file format. Please use a valid JSON file.', 'error');
            }
        };
        
        reader.onerror = () => {
            this.showToast('Error reading file', 'error');
        };
        
        reader.readAsText(file);
        
        // Reset file input
        e.target.value = '';
    },
    
    // ============================================
    // EVENT HANDLERS
    // ============================================
    
    /**
     * Handle click events on notes grid (event delegation)
     * @param {Event} e - Click event
     */
    handleNoteClick(e) {
        const actionBtn = e.target.closest('[data-action]');
        const noteCard = e.target.closest('.note-card');
        
        if (!noteCard) return;
        
        const noteId = noteCard.dataset.id;
        
        if (actionBtn) {
            e.stopPropagation();
            const action = actionBtn.dataset.action;
            
            if (action === 'edit') {
                this.openEditModal(noteId);
            } else if (action === 'delete') {
                this.openDeleteModal(noteId);
            }
        } else {
            // Click on card body - open edit modal
            this.openEditModal(noteId);
        }
    },
    
    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} e - Keyboard event
     */
    handleKeyboard(e) {
        // Escape key to close modals
        if (e.key === 'Escape') {
            if (this.elements.noteModal.classList.contains('active')) {
                this.closeNoteModal();
            }
            if (this.elements.deleteModal.classList.contains('active')) {
                this.closeDeleteModal();
            }
        }
        
        // Ctrl/Cmd + N to add new note
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            this.openAddModal();
        }
        
        // Ctrl/Cmd + F to focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            this.elements.searchInput.focus();
        }
    },
    
    /**
     * Update character count display
     * @param {Event} e - Input event
     * @param {string} type - 'title' or 'desc'
     */
    updateCharCount(e, type) {
        const count = e.target.value.length;
        if (type === 'title') {
            this.elements.titleCharCount.textContent = count;
        } else {
            this.elements.descCharCount.textContent = count;
        }
    },
    
    // ============================================
    // UTILITY FUNCTIONS
    // ============================================
    
    /**
     * Generate a unique ID for notes
     * @returns {string} - Unique ID
     */
    generateId() {
        return 'note_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },
    
    /**
     * Format date for display
     * @param {string} dateString - ISO date string
     * @returns {string} - Formatted date
     */
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        
        // Less than 24 hours ago
        if (diff < 86400000) {
            const hours = Math.floor(diff / 3600000);
            if (hours < 1) {
                const minutes = Math.floor(diff / 60000);
                return minutes < 1 ? 'Just now' : `${minutes}m ago`;
            }
            return `${hours}h ago`;
        }
        
        // Less than 7 days ago
        if (diff < 604800000) {
            const days = Math.floor(diff / 86400000);
            return days === 1 ? 'Yesterday' : `${days} days ago`;
        }
        
        // Format as date
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
        });
    },
    
    /**
     * Format date for filename
     * @param {Date} date - Date object
     * @returns {string} - Formatted date string
     */
    formatDateForFile(date) {
        return date.toISOString().split('T')[0].replace(/-/g, '');
    },
    
    /**
     * Escape HTML special characters
     * @param {string} text - Text to escape
     * @returns {string} - Escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },
    
    /**
     * Show toast notification
     * @param {string} message - Message to display
     * @param {string} type - Toast type ('success', 'error', 'warning')
     */
    showToast(message, type = 'success') {
        this.elements.toastMessage.textContent = message;
        
        // Update icon based on type
        const iconMap = {
            success: 'check-circle',
            error: 'x-circle',
            warning: 'alert-circle'
        };
        
        const toastIcon = this.elements.toast.querySelector('.toast-icon');
        toastIcon.setAttribute('data-lucide', iconMap[type] || 'check-circle');
        
        // Update icon color
        const colorMap = {
            success: 'var(--success-color)',
            error: 'var(--danger-color)',
            warning: 'var(--warning-color)'
        };
        toastIcon.style.color = colorMap[type] || colorMap.success;
        
        // Re-initialize icon
        lucide.createIcons();
        
        // Show toast
        this.elements.toast.classList.add('active');
        
        // Hide after 3 seconds
        setTimeout(() => {
            this.elements.toast.classList.remove('active');
        }, 3000);
    }
};

// ============================================
// ADDITIONAL HELPER - Service Worker Registration (Optional)
// ============================================

/**
 * Register service worker for offline capability (if needed)
 * Uncomment to enable PWA features
 */
/*
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered:', registration);
            })
            .catch(error => {
                console.log('SW registration failed:', error);
            });
    });
}
*/

// ============================================
// END OF APPLICATION
// ============================================

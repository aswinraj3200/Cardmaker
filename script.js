document.addEventListener('DOMContentLoaded', () => {
    // === DOM ELEMENTS ===
    const inputs = {
        title: document.getElementById('input-title'),
        subtitle: document.getElementById('input-subtitle'),
        description: document.getElementById('input-description'),
        imageUrl: document.getElementById('input-image-url'),
        imageUpload: document.getElementById('input-image-upload')
    };

    const preview = {
        card: document.getElementById('card-preview'),
        title: document.getElementById('card-title'),
        subtitle: document.getElementById('card-subtitle'),
        description: document.getElementById('card-description'),
        image: document.getElementById('card-image')
    };

    const themeBtns = document.querySelectorAll('.theme-btn');
    const imageTabBtns = document.querySelectorAll('.tab-btn');
    const resetBtn = document.getElementById('btn-reset');
    const downloadBtn = document.getElementById('btn-download');
    const uploadLabel = document.getElementById('upload-label');

    // === STATE ===
    const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80";

    // === 1. LIVE PREVIEW LOGIC ===
    function updateText(inputId, previewElement, defaultText) {
        inputs[inputId].addEventListener('input', (e) => {
            previewElement.textContent = e.target.value.trim() || defaultText;
        });
    }

    // Initialize listeners
    updateText('title', preview.title, 'Jane Doe');
    updateText('subtitle', preview.subtitle, 'Software Engineer');
    updateText('description', preview.description, 'Brief description about the person or product...');

    // === 2. THEME SWITCHING ===
    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            themeBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');

            // Get selected theme
            const theme = btn.dataset.theme;

            // Update card class (preserve 'card' base class)
            preview.card.className = `card ${theme}`;
        });
    });

    // === 3. IMAGE HANDLING ===

    // Switch Tabs (URL vs Upload)
    imageTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            imageTabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Toggle visibility
            if (btn.id === 'tab-url') {
                inputs.imageUrl.classList.remove('hidden');
                uploadLabel.classList.add('hidden');
            } else {
                inputs.imageUrl.classList.add('hidden');
                uploadLabel.classList.remove('hidden');
            }
        });
    });

    // Handle URL Input
    inputs.imageUrl.addEventListener('input', (e) => {
        const url = e.target.value.trim();
        if (url) {
            preview.image.src = url;
            // Simple error handling for broken image
            preview.image.onerror = () => {
                // If it fails, maybe basic keep old one or show placeholder, 
                // but standard behavior is broken image icon. 
                // We'll revert to default if it's completely empty but not on error for now 
                // to avoid flickering if user is typing.
            };
        } else {
            preview.image.src = DEFAULT_IMAGE;
        }
    });

    // Handle File Upload
    inputs.imageUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (readerEvent) => {
                preview.image.src = readerEvent.target.result;
            };
            reader.readAsDataURL(file);
            // Update label text
            uploadLabel.querySelector('span').textContent = file.name;
        }
    });

    // === 4. RESET functionality ===
    resetBtn.addEventListener('click', () => {
        // Clear Inputs
        inputs.title.value = '';
        inputs.subtitle.value = '';
        inputs.description.value = '';
        inputs.imageUrl.value = '';
        inputs.imageUpload.value = '';

        // Reset Preview Content
        preview.title.textContent = 'Jane Doe';
        preview.subtitle.textContent = 'Software Engineer';
        preview.description.textContent = 'Brief description about the person or product...';
        preview.image.src = DEFAULT_IMAGE;
        uploadLabel.querySelector('span').textContent = 'Click to Upload Image';

        // Reset Theme to default (Modern)
        themeBtns[0].click(); // Simulates click on first button (Usually Modern)

        // Reset Image Tab to URL
        document.getElementById('tab-url').click();
    });

    // === 5. DOWNLOAD functionality ===
    downloadBtn.addEventListener('click', () => {
        // Use html2canvas library
        // We select the card-preview element
        const cardElement = document.getElementById('card-preview');

        // Add a loading state to button
        const originalText = downloadBtn.textContent;
        downloadBtn.textContent = 'Generating...';
        downloadBtn.disabled = true;

        // Html2Canvas options
        const options = {
            backgroundColor: null, // Transparent background if supported, or white
            scale: 2 // Higher scale for better quality
        };

        html2canvas(cardElement, options).then(canvas => {
            // Create download link
            const link = document.createElement('a');
            link.download = `card-${Date.now()}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();

            // Reset button
            downloadBtn.textContent = originalText;
            downloadBtn.disabled = false;
        }).catch(err => {
            console.error('Download failed:', err);
            alert('Could not download image. Please try again.');
            downloadBtn.textContent = originalText;
            downloadBtn.disabled = false;
        });
    });

    // === 6. LOCAL STORAGE PERSISTENCE ===
    const STORAGE_KEY = 'card_generator_data';

    function saveData() {
        const data = {
            title: inputs.title.value,
            subtitle: inputs.subtitle.value,
            description: inputs.description.value,
            imageUrl: inputs.imageUrl.value,
            theme: document.querySelector('.theme-btn.active')?.dataset.theme || 'modern'
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function loadData() {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                const data = JSON.parse(saved);

                // Restore inputs
                if (data.title) { inputs.title.value = data.title; preview.title.textContent = data.title; }
                if (data.subtitle) { inputs.subtitle.value = data.subtitle; preview.subtitle.textContent = data.subtitle; }
                if (data.description) { inputs.description.value = data.description; preview.description.textContent = data.description; }

                // Restore Image URL (Uploads are harder to persist without Base64 overlap, 
                // sticking to URL persistence for simplicity or Base64 if small enough. 
                // For this demo, we just persist URL input)
                if (data.imageUrl) {
                    inputs.imageUrl.value = data.imageUrl;
                    preview.image.src = data.imageUrl;
                }

                // Restore Theme
                if (data.theme) {
                    const btn = document.querySelector(`.theme-btn[data-theme="${data.theme}"]`);
                    if (btn) btn.click();
                }

            } catch (e) {
                console.error("Error parsing saved data", e);
            }
        }
    }

    // Load data on start
    loadData();

    // Auto-save on input changes
    inputs.title.addEventListener('input', saveData);
    inputs.subtitle.addEventListener('input', saveData);
    inputs.description.addEventListener('input', saveData);
    inputs.imageUrl.addEventListener('input', saveData);
    themeBtns.forEach(btn => btn.addEventListener('click', saveData));
});

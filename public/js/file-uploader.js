class FileUploader {
  constructor(formId, fileInputId, onUploadSuccess, onUploadError) {
    this.form = document.getElementById(formId);
    this.fileInput = document.getElementById(fileInputId);
    this.fileName = document.getElementById('fileName');
    this.uploadButton = document.getElementById('uploadButton');
    this.buttonText = document.getElementById('buttonText');
    this.loadingSpinner = document.getElementById('loadingSpinner');
    this.apiClient = new ApiClient();
    this.onUploadSuccess = onUploadSuccess;
    this.onUploadError = onUploadError;

    this.MAX_FILE_SIZE = 5 * 1024 * 1024;

    this.init();
  }

  init() {
    this.fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        this.fileName.textContent = file.name;
        this.validateFile(file);
      } else {
        this.fileName.textContent = 'Seleccionar archivo...';
      }
    });

    this.form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.handleUpload();
    });
  }

  validateFile(file) {
    if (!file.name.endsWith('.csv') && file.type !== 'text/csv') {
      this.showError('El archivo debe ser un CSV (.csv)');
      return false;
    }

    if (file.size > this.MAX_FILE_SIZE) {
      this.showError(`El archivo excede el tamaño máximo (${this.MAX_FILE_SIZE / 1024 / 1024}MB)`);
      return false;
    }

    return true;
  }

  async handleUpload() {
    const file = this.fileInput.files[0];

    if (!file) {
      this.showError('Por favor selecciona un archivo');
      return;
    }

    if (!this.validateFile(file)) {
      return;
    }

    this.setLoadingState(true);

    try {
      const result = await this.apiClient.uploadCSV(file);
      this.setLoadingState(false);
      this.onUploadSuccess(result);
      this.resetForm();
    } catch (error) {
      this.setLoadingState(false);
      this.onUploadError(error);
    }
  }

  setLoadingState(loading) {
    if (loading) {
      this.uploadButton.disabled = true;
      this.fileInput.disabled = true;
      this.buttonText.textContent = 'Procesando...';
      this.loadingSpinner.classList.remove('hidden');
    } else {
      this.uploadButton.disabled = false;
      this.fileInput.disabled = false;
      this.buttonText.textContent = 'Procesar Archivo';
      this.loadingSpinner.classList.add('hidden');
    }
  }

  resetForm() {
    this.form.reset();
    this.fileName.textContent = 'Seleccionar archivo...';
  }

  showError(message) {
    alert(`Error: ${message}`);
  }
}

window.FileUploader = FileUploader;

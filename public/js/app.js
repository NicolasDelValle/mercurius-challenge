document.addEventListener('DOMContentLoaded', () => {
  const resultsSection = document.getElementById('resultsSection');
  const totalRecords = document.getElementById('totalRecords');
  const successCount = document.getElementById('successCount');
  const errorCount = document.getElementById('errorCount');
  const batchId = document.getElementById('batchId');
  const processedAt = document.getElementById('processedAt');
  const emailStatus = document.getElementById('emailStatus');
  const errorsTable = document.getElementById('errorsTable');
  const errorsTableBody = document.getElementById('errorsTableBody');

  function handleUploadSuccess(result) {
    // Extract data from new response format
    const data = result.data || {};
    const progress = data.progress || {};
    const errors = data.errors || [];

    // Map new format to display elements
    totalRecords.textContent = progress.total || 0;
    successCount.textContent = progress.successful || 0;
    errorCount.textContent = progress.failed || 0;

    // Handle batch info
    batchId.textContent = 'N/A';
    processedAt.textContent = new Date(result.timestamp || Date.now()).toLocaleString('es-ES');
    emailStatus.textContent = data.status === 'completed' ? '✅ Procesado' : '⏳ Procesando';

    if (errors && errors.length > 0) {
      errorsTable.classList.remove('hidden');
      displayErrors(errors);
    } else {
      errorsTable.classList.add('hidden');
    }

    resultsSection.classList.remove('hidden');
    resultsSection.scrollIntoView({ behavior: 'smooth' });

    const failedCount = progress.failed || 0;
    if (failedCount === 0) {
      alert('✅ Archivo procesado exitosamente sin errores');
    } else {
      alert(`⚠️ Archivo procesado con ${failedCount} errores. Revisa la tabla de errores.`);
    }
  }

  function handleUploadError(error) {
    alert(`❌ Error al procesar el archivo:\n${error.message}`);
    console.error('Upload error:', error);
  }

  function displayErrors(errors) {
    errorsTableBody.innerHTML = '';

    errors.forEach((error) => {
      const row = document.createElement('tr');

      row.innerHTML = `
        <td>${error.line}</td>
        <td>${escapeHtml(error.error)}</td>
        <td><pre>${escapeHtml(JSON.stringify(error.row, null, 2))}</pre></td>
      `;
      errorsTableBody.appendChild(row);
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  const uploader = new FileUploader(
    'uploadForm',
    'fileInput',
    handleUploadSuccess,
    handleUploadError
  );

  console.log('Application initialized');
});
